<template>
  <div id="app" @click="clicked">
    <c-header></c-header>
    <transition name="fade" mode="out-in">
      <router-view></router-view>
    </transition>
  </div>
</template>

<script>
import CHeader from "./components/title";
export default {
  components: { CHeader },
  name: 'app',
  data (){
    return {
        lTime: new Date().getTime(), // 最后一次点击的时间
        cTime: new Date().getTime(), //当前时间
        // tOut: 60 * 10 * 1000,   //超时时间10min
        tOut: 1 * 60 * 1000,
        t1: ''
    }
  },
  mounted () {
    // 判断系统使用期限是否到期
    // this.initOverdue()
    // 设置系统超时时间
    this.db.execSQL(`select * from sys_dic where key = 'tOut'`).then(result => {
      this.$store.dispatch("SetOTime", result[0].value)
    })
    this.t1 = setInterval(this.tTime, 1000);
  },
  methods:{
    initOverdue(){
      this.$moment().add(7, 'd');
    },
    clicked () {
      this.lTime = new Date().getTime()  //当界面被点击更新点击时间
    },
    tTime() {
      this.cTime = new Date().getTime();
      // 一分钟
      let baseTout = 1 * 60 * 1000
      this.tOut = localStorage.getItem('o_time') ? baseTout * localStorage.getItem('o_time') : baseTout * 10
      if ((this.cTime - this.lTime) > this.tOut) {
        // 未登录状态不判断
        if(JSON.parse(localStorage.getItem('token')) && JSON.parse(localStorage.getItem('token')) != ""){
          this.$message({
            message: '登录超时，请重新登录！',
            type: 'warning',
            duration: 500,
            onClose: () => {
              this.$store.dispatch("LogOut").then(() => {
                  this.$router.push('/login')
                });
            }
          })
        }else {
          return
        }   
      }
    },
  },
};
</script>

<style>
/* CSS */
</style>
