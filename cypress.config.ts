import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    // 基础配置
    baseUrl: 'http://localhost:3007', //TODO:这里替换成正在启动的页面端口
    viewportWidth: 1280,
    viewportHeight: 720,

    // 超时设置
    defaultCommandTimeout: 8000,
    pageLoadTimeout: 20000,

    // 测试文件
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',

    // 简化的事件设置
    setupNodeEvents(on, config) {
      // 基本配置，不添加复杂逻辑
      return config;
    },
  },

  component: {
    devServer: {
      framework: 'react',
      bundler: 'webpack',
    },
  },
});
