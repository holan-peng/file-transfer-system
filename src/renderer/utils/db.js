import * as utils from './utils'
import fs from 'fs'
import config from '../../../package.json'
// export const dbPath = '/Users/yangyang/Documents/workSpace/file-transfer-system/static/fts.db'
import * as initSqlJs from 'sql.js/dist/sql-asm'
var fileName = 'fts.db'
var dbFile = utils.getDBPath(fileName)
var db = null

var getDB = function() {
  if (!db) {
    throw 'db init err, see console log'
  }
  return db
}

var execLocalSql = function(sql){
  let result = getDB().exec(sql)[0]
    if(!result) {
        return []
    }
    let tmp = []
    let vLen = result.values.length
    for(let i = 0; i < vLen; i++) {
        let t = {}
        for(let j = 0; j < result.columns.length; j++) {
            t[result.columns[j]] = result.values[i][j]
        }
        tmp.push(t)
    }
    return tmp
}

export const execSQL = function (sql) {
  return new Promise((resolve, reject) => {
    resolve(execLocalSql(sql))
  });
}

export const insertOne = function (sql) {
  return new Promise((resolve, reject) => {
    let result = getDB().run(sql)
    fs.writeFileSync(dbFile, Buffer.from(getDB().export()))
    resolve(result)
  });
}

export const updateSql = function (sql) {
  return new Promise((resolve, reject) => {
    let result = getDB().run(sql)
    fs.writeFileSync(dbFile, Buffer.from(getDB().export()))
    resolve(result)
  });
}

export const deleteSql = function (sql) {
  return new Promise((resolve, reject) => {
    let result = getDB().run(sql)
    fs.writeFileSync(dbFile, Buffer.from(getDB().export()))
    resolve(result)
  });
}

export const submitSql = function (sql) {
  return new Promise((resolve, reject) => {
    let result = getDB().run(sql)
    fs.writeFileSync(dbFile, Buffer.from(getDB().export()))
    resolve(result)
  });
}

export const queryPage = function (tableName, pageCondition) {
  return new Promise((resolve, reject) => {
　　let assembleSql = 'select * from ' + tableName;
    if(pageCondition.conditions){
      assembleSql = assembleSql + ' where ' + pageCondition.conditions
    }
    if(pageCondition.orderBy){
      assembleSql = assembleSql + ' order by ' + pageCondition.orderBy
    }
    let limit = pageCondition.pageSize ? pageCondition.pageSize : 10
    let offset = pageCondition.pageNo ? (pageCondition.pageNo - 1) * limit : 0
    assembleSql = assembleSql + ' limit ' + limit + ' offset ' + offset;
    // 组装查询合计sql
    let assembleTotalSql = 'select count(*) as total from ( ' + tableName + ' )';
    if(pageCondition.conditions){
      assembleTotalSql = assembleTotalSql + ' where ' + pageCondition.conditions
    }

    // console.log(assembleSql);
    let rows = execLocalSql(assembleSql)
    let total = execLocalSql(assembleTotalSql)[0].total
    var result = {
      rows: rows,
      total
    }
　　resolve(result)
  });
}

export const queryConditionNoPage = function (tableName, pageCondition) {
  return new Promise((resolve, reject) => {
　　let assembleSql = 'select * from ' + tableName;
    if(pageCondition.conditions){
      assembleSql = assembleSql + ' where ' + pageCondition.conditions
    }
    if(pageCondition.orderBy){
      assembleSql = assembleSql + ' order by ' + pageCondition.orderBy
    }
    // 组装查询合计sql
    let assembleTotalSql = 'select count(*) as total from ( ' + tableName + ' )';
    if(pageCondition.conditions){
      assembleTotalSql = assembleTotalSql + ' where ' + pageCondition.conditions
    }

    // console.log(assembleSql);
    let rows = execLocalSql(assembleSql)
    let total = execLocalSql(assembleTotalSql)[0].total
    var result = {
      rows: rows,
      total
    }
　　resolve(result)
  });
}

export const querySqlExcel = function (sql) {
  return new Promise((resolve, reject) => {
    let rows = execLocalSql(sql)
    resolve(rows)
  });
}

export const querySqlPage = function (sql, pageSize, pageNo) {
  return new Promise((resolve, reject) => {
    let limit = pageSize ? pageSize : 10
    let offset = pageNo ? (pageNo - 1) * limit : 0
    var pageSql = sql + ' limit ' + limit + ' offset ' + offset;
    var totalSql = `select count(*) as total from (${sql})`
    var total = execLocalSql(totalSql)[0].total
    var result = {
      rows: execLocalSql(pageSql),
      total
    }
　　resolve(result)
  });
}

export const findReceiveMaxFileId = function () {
  var sql = "select max(id) as fileId from receive_file"
  return new Promise((resolve, reject) => {
　　resolve(execLocalSql(sql)[0].fileId)
  });
}

export const findPostMaxFileId = function () {
  var sql = "select max(id) as fileId from post_file"
  return new Promise((resolve, reject) => {
  　　resolve(execLocalSql(sql)[0].fileId)
  });
}


export const exportDBPath = function (){
  return new Promise((resolve, reject) => {
　　resolve(dbFile)
  });
}

export const getUnicode = function(prefix) {
  return new Promise((resolve, reject) => {
    var sql = `select value from sys_dic where key = 'index' `
    var computerIndex = ''
    execSQL(sql).then(data => {
      if(data.length > 0){
        computerIndex = data[0].value
      }else {
        var code = '';
				//设置长度，这里看需求，我这里设置了4
				var codeLength = 4;
				//设置随机字符
				var random = new Array(0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'Z', 'G', 'M', 'B',);
				//循环codeLength 我设置的4就是循环4次
				for (var i = 0; i < codeLength; i++) {
					var index = Math.floor(Math.random() * 9);
					code += random[index];
				}
        computerIndex = code
        let sql = `insert into sys_dic ('key', 'value') values ('index', ${computerIndex})`
        insertOne(sql)
      }
      var unicode = ''
      // var sql = `select unicode from receive_file where unicode like '${computerIndex + prefix}%' order by unicode desc limit 1`
      var sql = `select unicode from receive_file where unicode like '${prefix}%' order by unicode desc limit 1`
      execSQL(sql).then(data => {
        if(data.length > 0){
          var oriUnicode = data[0].unicode
          var index = parseInt(oriUnicode.substring(oriUnicode.length - 5, oriUnicode.length)) + 1
          // unicode = computerIndex + prefix + utils.PrefixZero(index, 4)
          unicode = prefix + utils.PrefixZero(index, 5)
        }else {
          unicode = prefix + '00001'
        }
        resolve(unicode)
      });
    });
  });
}

export default new Promise(async (ok, nok) => {
  try {
    let dbExist = fs.existsSync(dbFile)
    let sql = await initSqlJs()
    db = new sql.Database(dbExist ? fs.readFileSync(dbFile) : null)
    if(!dbExist) {
      db.run(`
      DROP TABLE IF EXISTS "busi_org";
      CREATE TABLE "busi_org" (
        "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
        "name" TEXT(255),
        "code" TEXT(255),
        "landline" TEXT(255),
        "head" TEXT(255),
        "org_type" TEXT(255),
        "head_phone" TEXT(255),
        "address" TEXT(1024),
        "is_enable" TEXT(255),
        "parent_id" INTEGER,
        "order_num" INTEGER,
        "create_time" DATE
      );


      DROP TABLE IF EXISTS "busi_user";
      CREATE TABLE "busi_user" (
              "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
              "name" TEXT(255),
              "phone" TEXT(255),
              "id_card" TEXT(255),
              "position" TEXT(255),
              "org_id" INTEGER,
              "create_time" DATE,
              "is_enable" TEXT(8),
              "type" TEXT(8)
            );

      DROP TABLE IF EXISTS "receive_file";
      CREATE TABLE "receive_file" (
        "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
        "unicode" TEXT,
        "type" TEXT,
        "receive_date" DATE,
        "receive_org" TEXT,
        "level" TEXT,
        "security_level" TEXT,
        "original_code" TEXT,
        "code" TEXT,
        "title" TEXT,
        "page_num" INTEGER,
        "remark" TEXT,
        "user_id" INTEGER,
        "create_time" DATE,
        "is_enclosure" TEXT,
        "enclosure_code" TEXT,
        "enclosure_type" TEXT,
        "flow_code" TEXT,
        "is_activate" TEXT
      );

      DROP TABLE IF EXISTS "receive_notation";
      CREATE TABLE "receive_notation" (
              "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
              "file_id" INTEGER,
              "leader_name" TEXT,
              "notion" TEXT,
              "create_time" DATE
            );


      DROP TABLE IF EXISTS "receive_record";
      CREATE TABLE "receive_record" (
        "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
        "file_id" INTEGER,
        "busi_org_id" INTEGER,
        "busi_user_id" INTEGER,
        "send_code" TEXT,
        "copies" INTEGER,
        "is_send" TEXT,
        "is_archive" TEXT,
        "is_repel" TEXT,
        "archive_report" TEXT,
        "remark" TEXT,
        "user_id" INTEGER,
        "create_time" DATE,
        "sign_time" DATE,
        "sign_idcard" TEXT,
        "sign_username" TEXT,
        "sign_type" TEXT,
        "arti_reason" TEXT,
        "arti_remark" TEXT,
        "archive_time" DATE,
        "archive_idcard" TEXT,
        "archive_username" TEXT,
        "deal_time" DATE,
        "deal_idcard" TEXT,
        "deal_username" TEXT,
        "sign_user_id" INTEGER,
        "archive_user_id" INTEGER,
        "deal_user_id" INTEGER,
        "inst_time" DATE,
        "inst_idcard" TEXT,
        "inst_username" TEXT,
        "is_instructions" TEXT,
        "inst_user_id" TEXT
      );

      DROP TABLE IF EXISTS "sys_dic";
      CREATE TABLE "sys_dic" (
        "id" INTEGER NOT NULL,
        "key" TEXT,
        "name" TEXT,
        "value" TEXT,
        PRIMARY KEY ("id")
      );

      BEGIN;
      INSERT INTO "sys_dic" VALUES (1, 'yes_no', 'yse', 1);
      INSERT INTO "sys_dic" VALUES (2, 'yes_no', 'no', 0);
      INSERT INTO sys_dic (id,"key",name,value) VALUES (4,'tOut',NULL,'10');
      COMMIT;

      DROP TABLE IF EXISTS "sys_user";
      CREATE TABLE "sys_user" (
              "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
              "account" TEXT(255),
              "password" TEXT(255),
              "salt" TEXT(255),
              "name" TEXT(255),
              "avatar" TEXT(2048),
              "phone" TEXT(255),
              "id_card" TEXT(255),
              "position" TEXT(255),
              "type" TEXT(2),
              "is_enable" TEXT(255),
              "create_time" DATE
            );

      BEGIN;
      INSERT INTO "sys_user" VALUES (1, 'admin', '661f7b60e29dc279d4febe0aa759200b', 4032, '系统管理员', NULL, NULL, NULL, '管理员', 1, 1, '2021-06-18 00:00:00');
      COMMIT;

      DROP TABLE IF EXISTS "sys_version";
      CREATE TABLE "sys_version" (
        "version" TEXT
      );

      BEGIN;
      INSERT INTO "sys_version" VALUES ('1.0.1');
      COMMIT;
      `)
    }
    // 判断系统版本
    execSQL(`select * from sys_version`).then(data => {
      if(data.length > 0){
        // 比较之后大于0 则需要更新
        if(utils.compareVersion(config.version, data[0].version) > 0){
          // 比较是否需要更新第一个版本
          if(config.version == '1.0.1'){
            db.run(`
              ALTER TABLE receive_file ADD COLUMN unicode TEXT;
              ALTER TABLE receive_record ADD COLUMN sign_user_id INTEGER;
              ALTER TABLE receive_record ADD COLUMN archive_user_id INTEGER;
              ALTER TABLE receive_record ADD COLUMN deal_user_id INTEGER;

              ALTER TABLE receive_record ADD COLUMN inst_time DATE;
              ALTER TABLE receive_record ADD COLUMN inst_idcard TEXT;
              ALTER TABLE receive_record ADD COLUMN inst_username TEXT;
              ALTER TABLE receive_record ADD COLUMN is_instructions TEXT;
              ALTER TABLE receive_record ADD COLUMN inst_user_id TEXT;
            `)
          }else if(config.version == '1.0.2'){
            console.log('更新版本号：1.0.2');
            db.run(`
              INSERT INTO sys_dic (id,"key",name,value) VALUES (4,'tOut',NULL,'10');
            `)
          }else if(config.version == '1.0.3'){
            console.log('更新版本号：1.0.3');
            db.run(`
              ALTER TABLE receive_file ADD COLUMN flow_code TEXT;
              ALTER TABLE receive_file ADD COLUMN is_activate TEXT;
              ALTER TABLE busi_org ADD COLUMN org_type TEXT;
            `)
          }
          // 最终需要将版本更新到数据库
          updateSql(`update sys_version set version = '${config.version}'`)
        }
      }else {
        alert('无法获取版本号，请联系管理员！')
      }
    })
    
    ok({
      // install func for Vue.use
      install(vue) {
        // inject db for vue component
        vue.prototype.db = {
          execSQL,
          submitSql,
          insertOne,
          updateSql,
          deleteSql,
          queryPage,
          querySqlPage,
          findReceiveMaxFileId,
          findPostMaxFileId,
          querySqlExcel,
          queryConditionNoPage,
          exportDBPath,
          getUnicode
        }
      }
    })
  } catch (error) {
    nok(error)
  }
})