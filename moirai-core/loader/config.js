const path=require('path');
const {sep}=path;//兼容不同操作系统的路径分隔符
/* 
config loader
@param {object} app koa 实例
加载配置文件
配置区分 本地/测试/生产 ，通过env环境读取不同文件配置 env.config
通过env.config覆盖default.config加载到 app.config中

目录下对应的config配置
默认配置文件： config/config.default.js
本地配置文件： config/config.local.js
测试配置文件： config/config.beta.js
生产配置文件： config/config.prod.js
*/
module.exports=(app)=>{
    //找到config目录
    const configPath=path.resolve(app.baseDir,`.${sep}config`);
    //获取default.config
    let defaultConfig={};
    try{
        defaultConfig=require(path.resolve(configPath,`.${sep}config.default.js`));
    }
    catch(err){
        console.log('未找到默认配置文件 config.default.js');
    }
    //获取env.config
    let envConfig={};
    try{
        if(app.env.isLocal()){//本地环境
            envConfig=require(path.resolve(configPath,`.${sep}config.local.js`));
        }
        else if(app.env.isProduction()){//测试环境
            envConfig=require(path.resolve(configPath,`.${sep}config.beta.js`));
        }
        else if(app.env.isBeta()){//生产环境
            envConfig=require(path.resolve(configPath,`.${sep}config.prod.js`));
        }
    }
    catch(err){
        console.log(`未找到当前环境配置文件 config.${app.env.get()}.js`);
    }
    //覆盖并加载config配置
    app.config= Object.assign({},defaultConfig,envConfig);
}