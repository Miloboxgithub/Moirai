const glob = require('glob');
const path=require('path');
const {sep}=path;//兼容不同操作系统的路径分隔符
/* 
extend loader
@param {object} app koa 实例
加载所有扩展，可通过 'app.extend.${目录}.${文件名}' 访问
例子：
app/extend
    --custom-module.js
        
=> app.extend.customModule
*/
module.exports=(app)=>{
    //读取 app/extend/**.js  下的所有文件
    
    const extendPath=path.resolve(app.businessPath,`.${sep}extend`);
    const fileList = glob.sync(path.resolve(extendPath,`.${sep}**${sep}**.js`));

    //遍历文件，加载到 app.extend 
    //const extend = {};
    fileList.forEach(file => {
        //获取文件名
        let name = path.resolve(file);
        //截取路径，如app/extend/custom-module.js => custom-module
        name = name.substring(name.lastIndexOf(`extend${sep}`) + `extend${sep}`.length,name.lastIndexOf('.'));
        // 把‘-’统一改完成驼峰命名法，如 custom-module => customModule
        name = name.replace(/[_-][a-z]/ig,(s)=>s.substring(1).toUpperCase());
        
        //过滤app已经存在的key
        for(const key in app)
        {
            if(key===name){
                console.warn(`[Warning] app.${key} already exists, extend ${file} has been ignored!`);
                return;
            }
        }
        //挂载到 extend 到 app
        app[name] = require(path.resolve(file))(app);
    });
}