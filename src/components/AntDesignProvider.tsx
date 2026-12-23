import type { ReactNode } from 'react';
import ConfigProvider from 'antd/es/config-provider';
import ruRU from 'antd/locale/ru_RU';

// Только на главной используются компоненты Ant Design.
export function AntDesignProvider({ children }: { children: ReactNode }) {
  return (
    <ConfigProvider
      locale={ruRU}
      theme={{
        token: {
          colorPrimary: '#171719',
          colorPrimaryHover: '#38383a',
          colorPrimaryActive: '#080808',
          colorLink: '#171719',
          colorLinkHover: '#38383a',
          fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
          borderRadius: 8,
          colorBgContainer: '#ffffff',
          colorBgLayout: '#ffffff',
          colorText: '#151518',
          colorTextSecondary: '#616164',
          colorBorder: '#dedee0',
          colorBorderSecondary: '#eeeef0',
        },
        components: {
          Input: {
            controlHeightLG: 48,
          },
          Modal: {
            borderRadiusLG: 14,
          },
          Segmented: {
            itemSelectedBg: '#ffffff',
            trackBg: '#f5f5f5',
          },
        },
      }}
    >
      {children}
    </ConfigProvider>
  );
}
