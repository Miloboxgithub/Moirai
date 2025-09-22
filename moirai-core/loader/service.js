const glob = require('glob');
const path=require('path');
const {sep}=path;//兼容不同操作系统的路径分隔符
/* 
service loader
@param {object} app koa 实例
加载所有接口服务，可通过 'app.service.${目录}.${文件名}' 访问
例子：
app/service
    --custom-module
        --a.js
=> app.service.customModule.a
*/
module.exports=(app)=>{
    //读取 app/service/**/**.js  下的所有文件
    
    const servicePath=path.resolve(app.businessPath,`.${sep}service`);
    const fileList = glob.sync(path.resolve(servicePath,`.${sep}**${sep}**.js`));

    //遍历文件，加载到 app.service 
    const service = {};
    fileList.forEach(file => {
        //获取文件名
        let name = path.resolve(file);
        //截取路径，如app/service/custom-module/a.js => custom-module/a
        name = name.substring(name.lastIndexOf(`service${sep}`) + `service${sep}`.length,name.lastIndexOf('.'));
        // 把‘-’统一改完成驼峰命名法，如 custom-module/a => customModule/a
        name = name.replace(/[_-][a-z]/ig,(s)=>s.substring(1).toUpperCase());

        //挂载service到内存app对象中
        let tempService=service;
        const nameList = name.split(sep);//['customModule'(目录),'a'(文件)]
        for(let i=0;i<nameList.length;i++){
            if(i===nameList.length-1){//最后一个，挂载service
                tempService[nameList[i]]=require(path.resolve(file))(app);
            }else{//不是最后一个，创建目录
                if(!tempService[nameList[i]]){ 
                    tempService[nameList[i]]={};
                }
                tempService=tempService[nameList[i]];
            }
        }
    });
    app.service=service;
}