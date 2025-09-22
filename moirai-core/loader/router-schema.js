const glob = require('glob');
const path = require('path');
const { sep } = path;//兼容不同操作系统的路径分隔符
/* 
router-schema loader
@param {object} app koa 实例

通过'json schema & ajv' 对API规则进行约束，配合api-params-verify中间件使用

app/router-schema/**.js 
=> app.routerSchema={
    '${api1}':${json schema1},
    '${api2}':${json schema2},
    ...
}
*/
module.exports = (app) => {
    //读取 app/router-schema 目录下的所有文件
    const routerSchemaPath = path.resolve(app.businessPath, `.${sep}router-schema`);
    const fileList = glob.sync(path.resolve(routerSchemaPath, `.${sep}**${sep}**.js`));

    //注册所有routerSchema，使得可以通过 app.routerSchema 访问
    const routerSchema = {};
    fileList.forEach(file => {
        routerSchema={
            ...routerSchema,
            ...require(path.resolve(file))(app)
        }
    });
    app.routerSchema = routerSchema;
}