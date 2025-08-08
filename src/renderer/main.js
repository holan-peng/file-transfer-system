import Vue from 'vue'

import App from './App'
import router from './router'
import store from './store'
// 引用element
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
import './permission'
// 日志
import './error'
import './icons'
import '@/styles/index.scss'
// 数据库操作
import dbModule from '@/utils/db.js'

import moment from 'moment'
import VueResource from 'vue-resource'

// MD5加密
import md5 from 'js-md5';

if (!process.env.IS_WEB) {
  if (!require('../../config').IsUseSysTitle) {
    require('@/styles/custom-title.scss')
  }
  // 当处于electron状态下才引用db
  Vue.prototype.$ipcApi = require('./utils/ipcRenderer').default
}
Vue.prototype.$moment = moment;
Vue.prototype.$md5 = md5;
Vue.prototype.getNowFormatDate = function() {
  var date = new Date();
  var seperator1 = "-";
  var seperator2 = ":";
  var year = date.getFullYear();
  var month = date.getMonth() + 1;
  var strDate = date.getDate();
  if (month >= 1 && month <= 9) {
    month = "0" + month;
  }
  if (strDate >= 0 && strDate <= 9) {
    strDate = "0" + strDate;
  }
  var hours=date.getHours();
  var minutes=date.getMinutes();
  var seconds=date.getSeconds();
  if (hours >= 0 && hours <= 9) {
    hours = "0" + hours;
  }
  if (minutes >= 1 && minutes <= 9) {
    minutes = "0" + minutes;
  }
  if (seconds >= 1 && seconds <= 9) {
    seconds = "0" + seconds;
  }
  var currentdate = year + seperator1 + month + seperator1 + strDate + ' ' + hours + seperator2 + minutes + seperator2 + seconds;
  return currentdate;
};
Vue.use(ElementUI)
Vue.use(VueResource)
Vue.config.productionTip = false

// wait async module
Promise.all([dbModule])
  .then(modules => {
    // console.log(modules)
    modules.forEach(module => Vue.use(module))
    /* eslint-disable no-new */
    const vue = new Vue({
      components: { App },
      router,
      store,
      template: '<App/>'
    }).$mount('#app')
  })

// export default vue
