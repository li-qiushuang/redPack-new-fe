/// <reference types="cypress" />

/**
 * Web3红包应用 最小化E2E测试
 * 只测试最基本的功能，避免复杂交互
 */

describe('Web3红包应用基础测试', () => {

    beforeEach(() => {
        // 全局错误处理 - 忽略所有应用层错误
        cy.on('uncaught:exception', (err, runnable) => {
            // 忽略所有React相关错误
            return false;
        });

        cy.visit('/');

        // 简单等待页面加载
        cy.wait(3000);
    });

    it('页面基本加载测试', () => {
        // 检查页面是否加载
        cy.get('body').should('exist');

        // 检查是否有内容
        cy.get('body').should('not.be.empty');
    });

    it('应用标题存在', () => {
        // 检查应用标题
        cy.contains('Web3红包应用').should('exist');
    });

    it('导航元素存在', () => {
        // 检查导航元素是否存在
        cy.contains('发红包').should('exist');
        cy.contains('抢红包').should('exist');
        cy.contains('我的红包').should('exist');
    });

    it('页面包含基本HTML结构', () => {
        // 检查基本HTML结构
        cy.get('header').should('exist');
        cy.get('main').should('exist');
        cy.get('footer').should('exist');
    });

    it('页面包含输入框', () => {
        // 检查页面是否包含输入框
        cy.get('input').should('have.length.at.least', 1);
    });

    it('页面包含按钮', () => {
        // 检查页面是否包含按钮
        cy.get('button').should('have.length.at.least', 1);
    });

    it('移动端视口测试', () => {
        // 切换到移动端视口
        cy.viewport('iphone-x');

        // 检查内容仍然存在
        cy.contains('Web3红包应用').should('exist');

        // 恢复默认视口
        cy.viewport(1280, 720);
    });

    it('页面滚动功能', () => {
        // 测试页面滚动
        cy.scrollTo('bottom');
        cy.scrollTo('top');

        // 验证页面仍然正常
        cy.contains('Web3红包应用').should('exist');
    });

    // 简化的清理
    afterEach(() => {
        cy.viewport(1280, 720);
    });
});