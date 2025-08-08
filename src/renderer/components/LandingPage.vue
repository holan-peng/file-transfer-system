<template>
  <div id="wrapper">
    <img id="logo" :src="logo" alt="electron-vue" />
    <main>
      <div class="left-side">
        <span class="title">欢迎进入本框架</span>
        <system-information></system-information>
        <div v-if="textarray.length === 0">
          <span>{{ text }}</span>
        </div>
        <div v-for="(itme, index) in textarray" :key="index" v-else>
          <span>{{ itme._id }}</span>
          <span>{{ itme.name }}</span>
          <span>{{ itme.age }}</span>
        </div>
      </div>

      <div class="right-side" v-if="isAdmin">
        <div class="doc">
          <div class="title alt">基础功能</div>
          <el-button type="primary" round @click="alertDBPath()">数据库路径</el-button>
          <el-button type="primary" round @click="connectIdCard()">测试身份证读卡器</el-button>
          <el-button type="primary" round @click="sysParamsMang()">系统配置</el-button>
          <!-- <el-button type="primary" round @click="open()">控制台打印</el-button> -->
          <!-- <el-button type="primary" round @click="CheckUpdate('one')">检查更新</el-button> -->
        </div>
        <!-- <div class="doc">
          <el-button type="primary" round @click="CheckUpdate('two')"
            >检查更新（第二种方法）</el-button
          >
          <el-button type="primary" round @click="StartServer"
            >启动内置服务端</el-button
          >
          <el-button type="primary" round @click="StopServer"
            >关闭内置服务端</el-button
          >
          <el-button type="primary" round @click="getMessage"
            >查看消息</el-button
          >
        </div>
        <div class="doc">
          <el-button type="primary" round @click="openNewWin"
            >打开新窗口</el-button
          >
        </div> -->
      </div>
    </main>
    <el-dialog
      title="进度"
      :visible.sync="dialogVisible"
      :before-close="handleClose"
      center
      width="14%"
      top="45vh"
    >
      <div class="conten">
        <el-progress
          type="dashboard"
          :percentage="percentage"
          :color="colors"
          :status="progressStaus"
        ></el-progress>
      </div>
    </el-dialog>
    <sysParamsMang v-if="sysParamsMangVisiable" ref="sysParamsMang"/>
    <activiteCode v-if="activiteCodeVisiable" ref="activiteCode"/>
  </div>
</template>

<script>
import SystemInformation from "./LandingPage/SystemInformation";
import { message } from "@/api/login";
import { ipcRenderer } from "electron";
import sysParamsMang from "./sysParamsMang.vue";
import activiteCode from "./activiteCode.vue";
import {connectCrad, readCardCrad} from "@/api/index"
export default {
  name: "landing-page",
  components: { SystemInformation, sysParamsMang, activiteCode },
  data: () => ({
    text: "等待数据读取",
    newdata: {
      name: "yyy",
      age: "12",
    },
    logo: require("@/assets/logo.png"),
    textarray: [],
    percentage: 0,
    colors: [
      { color: "#f56c6c", percentage: 20 },
      { color: "#e6a23c", percentage: 40 },
      { color: "#6f7ad3", percentage: 60 },
      { color: "#1989fa", percentage: 80 },
      { color: "#5cb87a", percentage: 100 },
    ],
    dialogVisible: false,
    progressStaus: null,
    filePath: "",
    sysParamsMangVisiable: false,
    activiteCodeVisiable: false,
    isAdmin: false
  }),
  created() {
    // console.log("环境打印示例")
    // console.log(__lib);
    // console.log(process.env.TERGET_ENV)
    // console.log(process.env)
    ipcRenderer.on("download-progress", (event, arg) => {
      this.percentage = Number(arg);
    });
    ipcRenderer.on("download-error", (event, arg) => {
      if (arg) {
        this.progressStaus = "exception";
        this.percentage = 40;
        this.colors = "#d81e06";
      }
    });
    ipcRenderer.on("download-paused", (event, arg) => {
      if (arg) {
        this.progressStaus = "warning";
        this.$alert("下载由于未知原因被中断！", "提示", {
          confirmButtonText: "重试",
          callback: (action) => {
            this.$ipcApi.send("satrt-download");
          },
        });
      }
    });
    ipcRenderer.on("download-done", (event, age) => {
      this.filePath = age.filePath;
      this.progressStaus = "success";
      this.$alert("更新下载完成！", "提示", {
        confirmButtonText: "确定",
        callback: (action) => {
          this.$electron.shell.openPath(this.filePath);
        },
      });
    });
    ipcRenderer.on("UpdateMsg", (event, age) => {
      switch (age.state) {
        case -1:
          const msgdata = {
            title: "发生错误",
            message: age.msg,
          };
          this.dialogVisible = false;
          this.$ipcApi.send("open-errorbox", msgdata);
          break;
        case 0:
          this.$message("正在检查更新");
          break;
        case 1:
          this.$message({
            type: "success",
            message: "已检查到新版本，开始下载",
          });
          this.dialogVisible = true;
          break;
        case 2:
          this.$message({ type: "success", message: "无新版本" });
          break;
        case 3:
          this.percentage = age.msg.percent.toFixed(1);
          break;
        case 4:
          this.progressStaus = "success";
          this.$alert("更新下载完成！", "提示", {
            confirmButtonText: "确定",
            callback: (action) => {
              this.$ipcApi.send("confirm-update");
            },
          });
          break;

        default:
          break;
      }
    });
  },
  mounted() {
    this.isAdmin = JSON.parse(localStorage.getItem('token')) == 'admin'
    this.initOverdue()
  },
  methods: {
    initOverdue(){
      this.db.execSQL(`select * from sys_dic where key = 'tOverdue'`).then(result => {
        console.log(result);
        if(result.length <= 0){
          var t1 = 'YY'.concat(this.$moment().add(180, 'd').unix());
          var t2 = t1.concat('0');
          this.db.insertOne(`INSERT INTO sys_dic ("key",name,value) VALUES ('tOverdue', NULL, '${t2}');`)
        }else {
          // 设置过期时间
          var t1 = result[0].value.slice(2)
          var unixTs = t1.substring(0, t1.length - 1)
          let tOverdue = this.$moment(Number(unixTs.concat('000'))).format('YYYY-MM-DD')
          localStorage.setItem('tOverdue', tOverdue);
          console.log(this.$moment().unix(), Number(unixTs));
          if(this.$moment().unix() > Number(unixTs)){
            // 过期，需要重新激活
            this.activiteCodeVisiable = true
            this.$nextTick(() => {
              this.$refs.activiteCode.init()
            })
          }
        }
      })
    },
    openNewWin() {
      let data = {
        url: "/form/index",
      };
      this.$ipcApi.send("open-win", data);
    },
    getMessage() {
      message().then((res) => {
        this.$alert(res.data, "提示", {
          confirmButtonText: "确定",
        });
      });
    },
    StopServer() {
      this.$ipcApi.send("stop-server").then((res) => {
        this.$message({
          type: "success",
          message: "已关闭",
        });
      });
    },
    StartServer() {
      this.$ipcApi.send("statr-server").then((res) => {
        if (res) {
          this.$message({
            type: "success",
            message: res,
          });
        }
      });
    },
    alertDBPath(){
      var path = this.db.exportDBPath().then((res) => {
        this.$message({
          type: "success",
          message: res,
        });
      });
    },
    async connectIdCard(){
      // var res = CertCtlConnect()
      var res = "";
      connectCrad().then(response => {
        // console.log('connect:', response);
        if(response.status != 200){
          this.$message.error(`读卡器连接失败，请检查端口或读卡程序是否启动：${response.statusText}`)
        }else {
          readCardCrad().then(response => {
            if(response.status != 200){
              this.$message.error(`读卡失败：${response.statusText}`)
            }else {
              console.log(response.data)
              let resBody = response.data
              if(resBody.resultFlag != 0){
                this.$message.error(`读卡失败：${resBody.errorMsg}`)
              }else {
                let idcard = resBody.resultContent
                this.$message({
                  type: "success",
                  message: `读卡成功，身份证号码：${idcard.certNumber}`,
                });
              }
            }
          }, response => {
            console.log(response);     
          });
        }
      }, response => {
        console.log(response);     
      });
    },
    // 获取electron方法
    open() {},
    CheckUpdate(data) {
      switch (data) {
        case "one":
          this.$ipcApi.send("check-update").then((res) => {
            console.log("启动检查");
          });

          break;
        case "two":
          this.$ipcApi.send("start-download").then(() => {
            this.dialogVisible = true;
          });

          break;

        default:
          break;
      }
    },
    handleClose() {
      this.dialogVisible = false;
    },
    sysParamsMang(){
      this.sysParamsMangVisiable = true
      this.$nextTick(() => {
        this.$refs.sysParamsMang.init()
      })
    },
  },
  destroyed() {
    console.log("销毁了哦");
    this.$ipcApi.remove("confirm-message");
    this.$ipcApi.remove("download-done");
    this.$ipcApi.remove("download-paused");
    this.$ipcApi.remove("confirm-stop");
    this.$ipcApi.remove("confirm-start");
    this.$ipcApi.remove("confirm-download");
    this.$ipcApi.remove("download-progress");
    this.$ipcApi.remove("download-error");
  },
};
</script>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: "Source Sans Pro", sans-serif;
}

#wrapper {
  padding: 60px 80px;
}

#logo {
  height: auto;
  margin-bottom: 20px;
  width: 420px;
}

main {
  display: flex;
  justify-content: space-between;
}

main > div {
  flex-basis: 50%;
}

.left-side {
  display: flex;
  flex-direction: column;
}

.welcome {
  color: #555;
  font-size: 23px;
  margin-bottom: 10px;
}

.title {
  color: #2c3e50;
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 6px;
}

.title.alt {
  font-size: 18px;
  margin-bottom: 10px;
}
.doc {
  margin-bottom: 10px;
}
.doc p {
  color: black;
  margin-bottom: 10px;
}
.doc .el-button {
  margin-top: 10px;
  margin-right: 10px;
}
.doc .el-button + .el-button {
  margin-left: 0;
}
.conten {
  text-align: center;
}
</style>