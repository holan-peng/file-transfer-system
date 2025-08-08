<template>
  <el-menu class="navbar-header-fixed" mode="horizontal">
    <div class="top-right">
      <div class="hb-bd">
        <hamburger
          class="hamburger-container"
          :toggleClick="toggleSideBar"
          :isActive="sidebar.opened"
        ></hamburger>
        <breadcrumb></breadcrumb>
      </div>

      <div class="top-select">
        <div class="go-index">{{time}}</div>
        <div class="select-right">
          <el-dropdown trigger="click">
            <div>
              <el-image :src="userImage" class="avatar">
                <div slot="error" class="image-slot">
                  <i class="el-icon-picture-outline"></i>
                </div>
              </el-image>
              <div class="el-dropdown-link">
               尊敬的： {{name}}
                <i class="el-icon-arrow-down el-icon--right"></i>
              </div>
            </div>
            <el-dropdown-menu slot="dropdown">
              <router-link to="/">
                <el-dropdown-item>返回首页</el-dropdown-item>
              </router-link>
              <!-- <el-dropdown-item @click.native="logout">
                <span>切换账号</span>
              </el-dropdown-item> -->
              <el-dropdown-item @click.native="changePass">
                <span>修改密码</span>
              </el-dropdown-item>
              <el-dropdown-item @click.native="logout">
                <span>退出登录</span>
              </el-dropdown-item>
               <el-dropdown-item @click.native="readHelp">
                <span>关于我们</span>
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </div>
    </div>
    <changePass v-if="changePassVisiable" ref="changePass"/>
    <el-dialog
      title="新疆巨友电子技术有限公司"
      :visible.sync="dialogVisible"
      :modal="false"
      :center="true"
      width="50%">
      <span>&nbsp;&nbsp;&nbsp;&nbsp;公司成立于2003年5月，致力于向客户提供IT领域及公共安全防范领域的最优系统解决方案和最佳应用服务，通过自身积极努力，力争成为新疆领先的行业领域业务核心供应商，为客户提供最优质的服务。
      </span>
      <el-divider><i class="el-icon-mobile-phone"></i></el-divider>
      <br>
      <span style="display: block;text-align: center;"> 
        <i class="el-icon-s-promotion"></i> 联系电话: <i>0991-2311911</i>&nbsp;&nbsp;&nbsp;&nbsp;
        <i class="el-icon-phone"></i> 客户服务热线: <i>0991-7978222</i>
      </span>
      <br>
      <span style="display: block;text-align: center;"> 
        <i class="el-icon-message-solid"></i> 软件许可期限: {{ tOverdue }}
      </span>
    </el-dialog>
  </el-menu>
</template>

<script>
import { format } from "date-fns";
import { mapGetters } from "vuex";
import Breadcrumb from "@/components/Breadcrumb";
import Hamburger from "@/components/Hamburger";
import changePass from "./changePass.vue";
export default {
  components: {
    Breadcrumb,
    Hamburger,
    changePass
  },
  data: () => ({
    changePassVisiable: false,
    time: "",
    userImage: require("@/assets/user.png"),
    dialogVisible: false,
    tOverdue: '',
  }),
  mounted() {
    this.init()
    this.set_time();
    this.timer = setInterval(() => {
      this.set_time();
    }, 60000);
  },
  methods: {
    init(){
      this.$nextTick(() => {
        this.tOverdue = localStorage.getItem('tOverdue')  
      })
      this.tOverdue = localStorage.getItem('tOverdue')
    },
    toggleSideBar() {
      this.$store.dispatch("ToggleSideBar");
    },
    logout() {
      this.$store.dispatch("LogOut").then(() => {
        this.$message({
          message: "退出成功",
          type: "success"
        });
        this.$router.push('/login')
      });
    },
    changePass (){
      this.changePassVisiable = true
      this.$nextTick(() => {
        this.$refs.changePass.init()
      })
    },
    readHelp(){
      this.dialogVisible = true
      // this.$alert(`<h2>新疆巨友电子技术有限公司</h2><br><br>
      // <span>
      
      // </span>
      // <strong>联系电话</strong>：<strong>0991-2311911</strong><br><br>
      // <strong>客户服务热线</strong>：<strong>0991-7978222</strong><br>`, '', {
      //   dangerouslyUseHTMLString: true,
      //   center: true, 
      //   showConfirmButton: false,
      // });
    },
    set_time() {
      setInterval(() => {
        this.time = format(new Date(), "yyyy/MM/dd HH:mm:ss");
      }, 1000);
      
    }
  },
  computed: {
    ...mapGetters(["name", "role", "sidebar"])
  },
  beforeDestroy() {
    console.log("销毁计时器------------");
    clearInterval(this.timer);
    this.timer = null;
  }
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.el-dialog .el-dialog__body{
      display: flex;
      justify-content: center;
      align-items: center;
}
.navbar-header-fixed {
  transition: width 0.28s;
  width: calc(100% - 256px);
  display: flex;
  align-items: center;
  position: fixed;
  right: 0;
  z-index: 1002;
  height: 62px;
  .hamburger-container {
    line-height: 58px;
    height: 50px;
    float: left;
    padding: 0 10px;
  }
  .logo {
    width: 199px;
    height: 62px;
  }
  .top-right {
    display: flex;
    width: 100%;
    height: 100%;
    background-color: #ffffff;
    justify-content: space-between;
    padding: 0 19px;
    .hb-bd {
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .avatar {
      width: 30px;
      height: 30px;
      margin-right: 10px;
      ::v-deep img {
        width: 100%;
        height: 100%;
        border-radius: 50%;
      }
    }
    .top-select {
      display: flex;
      align-items: center;
      .go-index {
        color: #333333;
        font-weight: 400;
        margin-right: 20px;
        padding-right: 20px;
        border-right: 1px solid #cccccc;
      }
      .select-right ::v-deep .el-dropdown > span {
        font-size: 6px;
      }
      .select-right {
        .el-dropdown-link {
          color: #333333;
          font-weight: 400;
        }
        ::v-deep .el-dropdown-selfdefine {
          display: flex;
          align-items: center;
        }
      }
    }
  }
}
</style>

