<template>
  <div class="login-container">
    <div class="login-top">
        <div class="login-logo">
          <svg-icon icon-class="logo-login" class="logo-link"></svg-icon>
        </div>
    </div>
    <div class="login-from-box">

      <div class="block">
        <el-carousel>
          <el-carousel-item v-for="item in imgs" :key="item.img">
            <img :src = "item.img" class="img" style="">
          </el-carousel-item>
        </el-carousel>
      </div>


      <el-form
        class="login-form"
        autocomplete="on"
        :model="loginForm"
        :rules="loginRules"
        ref="loginForm"
        label-position="left"
      >
        <h3 class="title">系统登录</h3>
        <el-form-item prop="username">
          <span class="svg-container svg-container_login">
            <svg-icon icon-class="user" />
          </span>
          <el-input
            name="username"
            type="text"
            v-model="loginForm.username"
            autocomplete="on"
            placeholder="用户名"
          />
        </el-form-item>
        <el-form-item prop="password">
          <span class="svg-container">
            <svg-icon icon-class="password"></svg-icon>
          </span>
          <el-input
            name="password"
            :type="pwdType"
            @keyup.enter.native="handleLogin"
            v-model="loginForm.password"
            autocomplete="on"
            placeholder="密码"
          ></el-input>
          <span class="show-pwd" @click="showPwd">
            <svg-icon :icon-class="pwdType ==='password'?'eye':'eye-open'" />
          </span>
        </el-form-item>
        <div class="login-btn">
          <button type="button" class="btn" @click="handleLogin">登录</button>
        </div>
      </el-form>
    </div>
    <div class="login-bottom">
      <span class="text">技术支持：新疆巨友电子技术有限公司</span>
    </div>
  </div>
</template>

<script>
import { isvalidUsername } from "@/utils/validate";

export default {
  name: "login",
  data() {
    const validateUsername = (rule, value, callback) => {
      if (!isvalidUsername(value)) {
        callback(new Error("请输入正确的用户名"));
      } else {
        callback();
      }
    };
    const validatePass = (rule, value, callback) => {
      if (value.length < 5) {
        callback(new Error("密码不能小于5位"));
      } else {
        callback();
      }
    };
    return {
      loginForm: {
        username: "",
        password: ""
      },
      loginRules: {
        username: [
          { required: true, trigger: "blur", validator: validateUsername }
        ],
        password: [{ required: true, trigger: "blur", validator: validatePass }]
      },
      loading: false,
      pwdType: "password",
      imgs:[
        {img:require('@/assets/L01.png'),}, {img:require('@/assets/L02.png'),}
      ]
    };
  },
  
  methods: {
    showPwd() {
      if (this.pwdType === "password") {
        this.pwdType = "";
      } else {
        this.pwdType = "password";
      }
    },
    handleLogin() {
      
      this.$refs.loginForm.validate(valid => {
        if (valid) {
          this.loading = true;
          this.db.execSQL(`select * from sys_user where account = '${this.loginForm.username}'`).then(result => {
            let loginPassword = this.$md5(this.loginForm.password + result[0].salt)
            if (result){
              if(result[0].is_enable == '0'){
                 this.$message.error('用户已被禁用，无法登录!');
                 return;
              }
              if (result[0].password == loginPassword){
                this.$store.dispatch("Login", result[0]).then(() => {
                  if(this.loginForm.password == '111111'){
                    this.$message.warning('该密码为初始密码，建议修改!');
                  }
                  this.loading = false;
                  this.$router.push({ path: "/" });
                }).catch(() => {
                  this.loading = false;
                });
              }else {
                this.$message.error('密码输入错误!');
              }
            }else {
              this.$message.error('用户不存在或已被禁用!');
            }
          }).catch((e) => {
            this.$message.error('用户名查询异常');
            console.log(e)
            this.loading = false;
          });
        } else {
          console.log("登录验证失败，账号或者密码错误！");
          return false;
        }
      });
    }
  }
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
$bg: #2d3a4b;
$light_gray: #eee;
$dark_gray: #889aa4;
$light_gray: #eee;

// login-top
.login-top{
  width:100%;
  height:10%;
}
.login-logo{
  width: 100%;height:100%;
}
.logo-link{
  width:20%;
  height:100%;
  margin-left: 10%;
}

// login-center
  .block{
    position: absolute;
    top:20%;
    left:10%;
    width:400px;
    height:420px;
  }
  .img{
    width:400px;
  }

// login-bottom
.login-bottom{ 
  width:100%;
  height:10%;
  position: relative;
}
.text{
  position: absolute;
  top: 40%;
  left: 42%;
}

/* reset element-ui css */
.login-container {
  position: fixed;
  height: 100%;
  width: 100%;
  background: #fff;
  top: 0;
  left: 0;
  ::v-deep .el-input {
    display: inline-block;
    height: 47px;
    width: 85%;
    input {
      background: transparent;
      border: 0px;
      -webkit-appearance: none;
      border-radius: 0px;
      padding: 12px 5px 12px 15px;
      // color: $light_gray;
      color: #999;
      height: 47px;
      &:-webkit-autofill {
        -webkit-box-shadow: 0 0 0px 1000px $bg inset !important;
        -webkit-text-fill-color: #fff !important;
      }
    }
  }
  ::v-deep .el-form-item {
    border: 1px solid #e6e6e6;
    background: #fff;
    border-radius: 5px;
    color: #454545;
  }
  .login-from-box {
    height: 80%;
    width: 100%;
    background: url("../../assets/backDL.jpg")  no-repeat;
    background-size:100% 100%;
    background-attachment:fixed;
    background-position: center 100%;

    position: relative;
    backdrop-filter: saturate(180%) blur(20px);

    .login-form {
      position: absolute;
      left: 60%;
      right: 20%;
      top:20%;
      width: 520px;
      padding: 35px 35px 15px 35px;
      // margin: 120px auto;
      align-items: center;
      color: white;
      background: #fff;
      border-radius: 10px;
      // box-shadow: 0 0.4px 0.6px rgba(0, 0, 0, 0.141),
      //   0 1px 1.3px rgba(0, 0, 0, 0.202), 0 1.9px 2.5px rgba(0, 0, 0, 0.25),
      //   0 3.4px 4.5px rgba(0, 0, 0, 0.298), 0 6.3px 8.4px rgba(0, 0, 0, 0.359),
      //   0 15px 20px rgba(0, 0, 0, 0.5);
      .login-btn {
        .btn {
          position: relative;
          width: 100%;
          padding: 6px 0;
          margin: 10px 0 36px 0;
          font-size: 1.2em;
          color: white;
          // background: transparent;
          background: #2c84ce;
          border: 2px solid hsla(204, 70%, 53%, 1);
          outline: none;
          cursor: pointer;
          overflow: hidden;
          transition: 0.5s;

          &::before {
            position: absolute;
            content: "";
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(
              120deg,
              transparent,
              hsla(204, 70%, 53%, 0.5),
              transparent
            );
            transform: translateX(-100%);
            transition: 0.5s;
          }

          &:hover {
            box-shadow: 0 0 20px 10px hsla(204, 70%, 53%, 0.5);
          }

          &:hover::before {
            transform: translateX(100%);
          }
        }
      }
    }
    .tips {
      font-size: 14px;
      color: #fff;
      margin-bottom: 10px;
      span {
        &:first-of-type {
          margin-right: 16px;
        }
      }
    }
    .svg-container {
      padding: 6px 5px 6px 15px;
      color: $dark_gray;
      vertical-align: middle;
      width: 30px;
      display: inline-block;
      &_login {
        font-size: 20px;
      }
    }
    .title {
      font-size: 26px;
      font-weight: 400;
      color: #2c84ce;
      // color: $light_gray;
      margin: 0px auto 40px auto;
      text-align: center;
      font-weight: bold;
    }
    .show-pwd {
      position: absolute;
      right: 10px;
      top: 7px;
      font-size: 16px;
      color: $dark_gray;
      cursor: pointer;
      user-select: none;
    }
  }
}
</style>
