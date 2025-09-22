const glob = require('glob');
const path=require('path');
const {sep}=path;//兼容不同操作系统的路径分隔符
/* 
controller loader
@param {object} app koa 实例
加载所有控制器，可通过 'app.controller.${目录}.${文件名}' 访问
例子：
app/controller
    --custom-module
        --a.js
=> app.controller.customModule.a
*/
module.exports=(app)=>{
    //读取 app/controller/**/**.js  下的所有文件
    
    const controllerPath=path.resolve(app.businessPath,`.${sep}controller`);
    const fileList = glob.sync(path.resolve(controllerPath,`.${sep}**${sep}**.js`));

    //遍历文件，加载到 app.controller 
    const controller = {};
    fileList.forEach(file => {
        //获取文件名
        let name = path.resolve(file);
        //截取路径，如app/controller/custom-module/a.js => custom-module/a
        name = name.substring(name.lastIndexOf(`controller${sep}`) + `controller${sep}`.length,name.lastIndexOf('.'));
        // 把‘-’统一改完成驼峰命名法，如 custom-module/a => customModule/a
        name = name.replace(/[_-][a-z]/ig,(s)=>s.substring(1).toUpperCase());
        //挂载controller到内存app对象中
        let tempController=controller;
        const nameList = name.split(sep);//['customModule'(目录),'a'(文件)]
        for(let i=0;i<nameList.length;i++){
            if(i===nameList.length-1){//最后一个，挂载controller
                const ControllerMoule= require(path.resolve(file))(app);
                tempController[nameList[i]]=  new ControllerMoule();
            }else{//不是最后一个，创建目录
                if(!tempController[nameList[i]]){ 
                    tempController[nameList[i]]={};
                }
                tempController=tempController[nameList[i]];
            }
        }
    });
    app.controller=controller;
}