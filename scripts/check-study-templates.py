"""Сверка собранного справочника с локальными шаблонами соседнего проекта СВОД."""

import ast
import re
import runpy
from html.parser import HTMLParser
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
APP = ROOT.parent / "SVOD/backend/app"
PAGES = ROOT / "dist/studies"


def templates():
    # Из сервиса нужно только название. Не импортируем API, модели или настройки.
    service = ast.parse((APP / "services/survey_template_service.py").read_text("utf-8"))
    catalog = next(ast.literal_eval(node.value) for node in service.body if isinstance(node, ast.Assign)
                   and any(isinstance(name, ast.Name) and name.id == "CATALOG" for name in node.targets))
    fixed = runpy.run_path(str(APP / "knowledge/survey_templates.py"))
    library = runpy.run_path(str(APP / "knowledge/survey_template_library.py"))["LIBRARY"]
    for slug, (name, _) in catalog.items():
        factory = fixed["TEMPLATES"].get(slug)
        fields = factory(fixed["Subject"]()) if factory else library[slug]()
        yield slug, name, [q for field in fields for q in field.get("children", [field])]


class Questionnaire(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.active = False
        self.depth = 0
        self.rows = []
        self.choices = []
        self.text = []
        self.feed(path.read_text("utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        if tag == "section" and dict(attrs).get("id") == "questions":
            self.active = True
        if not self.active:
            return
        if tag == "li":
            if not self.depth:
                self.rows.append([])
            self.depth += 1
        if tag == "label" and self.depth:
            self.choices.append(dict(attrs)["title"])

    def handle_endtag(self, tag):
        if tag == "section":
            self.active = False
        if self.active and tag == "li":
            self.depth -= 1

    def handle_data(self, data):
        if not self.active or not data.strip():
            return
        text = " ".join(data.split())
        self.text.append(text)
        if self.depth:
            self.rows[-1].append(text)


def check_question(slug, field, row, text):
    label, *answer = row
    if label != field["label"]:
        return f'ожидался вопрос «{field["label"]}», получен «{label}»'
    if field["type"] == "rating":
        scale = field["config"]
        if slug == "ueq":
            if f'от {scale["min"]} до {scale["max"]}' not in text:
                return "изменилась шкала UEQ"
        elif scale["ratingVariant"] == "nps":
            # В обеих анкетах подсказка записана в placeholder, а не в leftLabel и rightLabel.
            if answer != [field["placeholder"]] or (scale["min"], scale["max"]) != (0, 10):
                return "изменилась шкала рекомендации или её подсказка"
        else:
            expected = f'От {scale["min"]} «{scale["leftLabel"]}» до {scale["max"]} «{scale["rightLabel"]}»'
            if answer != [expected]:
                return f"ожидалась шкала {expected}"
    elif field["type"] == "longText":
        if not answer or not answer[0].startswith("Свободный ответ"):
            return "ожидался свободный ответ"
    elif slug != "sus":
        expected = [option["label"] for option in field["options"]]
        if len(answer) == 1 and field["type"] == "radio":
            options = re.findall("«([^»]+)»", answer[0])
        else:
            mode = {"radio": "Один вариант ответа", "checkbox": "Можно выбрать несколько вариантов"}
            if not answer or answer[0] != mode[field["type"]]:
                return "изменился тип выбора"
            options = answer[1:]
        if options != expected:
            return f"ожидались варианты {expected}"


def main():
    remaining = {path.parent.name for path in PAGES.glob("*/index.html")}
    count = total = 0
    for slug, name, fields in templates():
        if slug not in remaining:
            raise SystemExit(f"Нет страницы /studies/{slug}/. Проверьте сборку и каталог.")
        remaining.remove(slug)
        page = Questionnaire(PAGES / slug / "index.html")
        text = "".join(page.text)
        if f"«{name}»" not in text or len(page.rows) != len(fields):
            raise SystemExit(f"{slug} — ожидается шаблон «{name}» из {len(fields)} вопросов")
        if slug == "sus" and page.choices != [option["label"] for field in fields for option in field["options"]]:
            raise SystemExit("Варианты ответа в калькуляторе SUS расходятся с шаблоном")
        for i, (field, row) in enumerate(zip(fields, page.rows), 1):
            error = check_question(slug, field, row, text)
            if error:
                raise SystemExit(f"{slug}, вопрос {i} — {error}")
        count += 1
        total += len(fields)
    if remaining:
        raise SystemExit(f"В галерее нет шаблонов для {sorted(remaining)}")
    print(f"Справочник сверен с шаблонами СВОДа. Анкет — {count}, вопросов — {total}.")


if __name__ == "__main__":
    main()

