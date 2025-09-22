const Koa = require('koa');
const path = require('path');
const { sep } = path;//兼容不同操作系统的路径分隔符

const env = require('./env');

const middlewareLoader = require('./loader/middleware');
const serviceLoader = require('./loader/service');
const controllerLoader = require('./loader/controller');
const routerLoader = require('./loader/router');
const routerSchemaLoader = require('./loader/router-schema');
const extendLoader = require('./loader/extend');
const configLoader = require('./loader/config');


module.exports = {
    /* 
启动项目
options 项目配置
*/
    start(options = {}) {
        //koa实例
        const app = new Koa();

        //应用配置
        app.options = options;
        console.log('app.options', app.options);
        //项目根目录 基础路径
        app.baseDir = process.cwd();
        //业务文件路径
        app.businessPath = path.resolve(app.baseDir, `.${sep}app`);
        // console.log('app.businessPath',app.businessPath,app.baseDir)
        //初始化环境变量
        app.env = env();
        console.log('当前环境', app.env.get());

        //加载中间件
        middlewareLoader(app);
        console.log('app.middleware', app.middleware);
        console.log('中间件加载完成');
        //加载服务
        serviceLoader(app);
        console.log('app.service', app.service);
        console.log('服务加载完成');
        
        //加载控制器
        controllerLoader(app);
        console.log('app.controller', app.controller);
        console.log('控制器加载完成');
        //加载路由
        routerLoader(app);
        console.log('路由加载完成');
        //加载路由验证
        routerSchemaLoader(app);
        console.log('app.routerSchema', app.routerSchema);
        console.log('路由验证加载完成');
        //加载配置
        configLoader(app);
        console.log('app.config', app.config);
        console.log('配置加载完成');
        //加载扩展
        extendLoader(app);
        console.log('app.extend', app);
        console.log('扩展加载完成');

        //启动服务
        try {
            const port = process.env.PORT || 8080;
            const host = process.env.IP || '0.0.0.0';
            app.listen(port, host);
            console.log(`Server running at http://${host}:${port}/`);
        } catch (error) {
            console.error(error);
        }
    }
}