const glob = require('glob');
const path=require('path');
const {sep}=path;//兼容不同操作系统的路径分隔符
/* 
加载所有中间件，可通过 'app.middleware.${目录}.${文件名}' 访问
例子：
app/middleware
    --custom-module
        --a.js
=> app.middleware.customModule.a
*/
module.exports=(app)=>{
    //读取 app/middleware 目录下的所有中间件
    
    const middlewarePath=path.resolve(app.businessPath,`.${sep}middleware`);
    const fileList = glob.sync(path.resolve(middlewarePath,`.${sep}**${sep}**.js`));

    //遍历中间件，加载到 app.middleware 
    const middleware = {};
    fileList.forEach(file => {
        //获取文件名
        let name = path.resolve(file);
        //截取路径，如app/middleware/custom-module/a.js => custom-module/a
        name = name.substring(name.lastIndexOf(`middleware${sep}`) + `middleware${sep}`.length,name.lastIndexOf('.'));
        // 把‘-’统一改完成驼峰命名法，如 custom-module/a => customModule/a
        name = name.replace(/[_-][a-z]/ig,(s)=>s.substring(1).toUpperCase());
        //挂载middleware到内存app对象中
        let tempMiddleware=middleware;
        const nameList = name.split(sep);
        for(let i=0;i<nameList.length;i++){
            if(i===nameList.length-1){
                tempMiddleware[nameList[i]]=require(path.resolve(file))(app);
            }else{
                if(!tempMiddleware[nameList[i]]){ 
                    tempMiddleware[nameList[i]]={};
                }
                tempMiddleware=tempMiddleware[nameList[i]];
            }
        }
    });
    app.middleware=middleware;
}