import { remove } from "jszip"
const path = window.require('path')
const {remote} = window.require("electron")
/**
 * 获取uuid
 */
 export function getUUID () {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      return (c === 'x' ? (Math.random() * 16 | 0) : ('r&0x3' | '0x8')).toString(16)
    })
  }
  
  /**
   * 树形数据转换
   * @param {*} data
   * @param {*} id
   * @param {*} pid
   */
  export function treeDataTranslate (data, id = 'id', pid = 'parent_id') {
    var res = []
    var temp = {}
    for (var i = 0; i < data.length; i++) {
      temp[data[i][id]] = data[i]
    }
    for (var k = 0; k < data.length; k++) {
      if (temp[data[k][pid]] && data[k][id] !== data[k][pid]) {
        if (!temp[data[k][pid]]['children']) {
          temp[data[k][pid]]['children'] = []
        }
        if (!temp[data[k][pid]]['_level']) {
          temp[data[k][pid]]['_level'] = 1
        }
        data[k]['_level'] = temp[data[k][pid]]._level + 1
        temp[data[k][pid]]['children'].push(data[k])
      } else {
        res.push(data[k])
      }
    }
    return res
  }

    /**
   * 导出钱格式化数据
   * @param {*} filterVal
   * @param {*} jsonData
   */
    export function formatJson(filterVal, jsonData) {
　　　　return jsonData.map(v => filterVal.map(j => v[j]))
　　 }

    // 获取数据库路径
    export function getDBPath(name){
      return path.resolve(remote.app.isPackaged ? remote.app.getPath('userData') : "./", name)
    }
    
    // 比较版本大小
    export function compareVersion(v1, v2) {
      if (v1 == v2) {
        return 0;
      }
    
      const vs1 = v1.split(".").map(a => parseInt(a));
      const vs2 = v2.split(".").map(a => parseInt(a));
    
      const length = Math.min(vs1.length, vs2.length);
      for (let i = 0; i < length; i++) {
        if (vs1[i] > vs2[i]) {
          return 1;
        } else if (vs1[i] < vs2[i]) {
          return -1;
        }
      }
    
      if (length == vs1.length) {
        return -1;
      } else {
        return 1;
      }
    }

    export function PrefixZero(num, n) {
      return (Array(n).join(0) + num).slice(-n);
    }
    