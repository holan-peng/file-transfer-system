<template>
  <el-dialog
    title="行业分类"
    :visible.sync="industryDialog"
    width="35%"
    :before-close="handleClose"
  >
    <div class="top-block">
      <el-input v-model="filterText" placeholder="输入关键字进行过滤" style="margin-bottom: 10px" clearable @input="inputFilterText" @clear="clearText" />
      <!-- <el-scrollbar style="height:calc(100vh - 215px)"> -->
      <div>
        <el-tree
          ref="tree"
          v-loading="loading"
          :style="{ height: getDom,overflow:'auto',display:'flex' }"
          node-key="induNum"
          :render-after-expand="true"
          :data="treeData"
          accordion
          :props="defaultProps"
          :highlight-current="true"
          :default-expand-all="false"
          :check-on-click-node="true"
          :check-strictly="true"
          :show-checkbox="true"
          :expand-on-click-node="true"
          :default-expanded-keys="defaultInduNum"
          :filter-node-method="filterNode"
          :default-checked-keys="defaultInduNums"
          @node-click="handleNodeClick"
          @node-expand="handleNodeExpand"
          @node-collapse="handleNodeCollapse"
          @check-change="handleCheckChange"
        />
      </div>
      <!-- </el-scrollbar> -->
    </div>
    <div class="text-center mt-20">
      <el-button type="primary" @click="sureBtn">确认</el-button>
      <el-button type="primary" @click="handleClose">取消</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { v_height } from '@/libs/tool'
import { BaseVue, Form, customYufp } from '@lib'
import { TnatsinduresourceManager } from '@controller'
export default {
  mixins: [BaseVue, Form, customYufp],
  props: {
    loanDrecNumFilter: {
      type: String,
      default: ''
    },
    // 已选的行业编码（五级）
    loanUse: {
      type: String,
      default: ''
    },
    // 行业编码（根据产品编号查询到的，第五级，也是最底级的编码）
    loanUseFromPru: {
      type: String,
      default: ''
    },
    induNum: {
      type: String,
      default: 'all'
    },
    defaultInduNums: {
      type: Array,
      default: () => ([])
    },
    isSignalCheck: {
      type: Boolean,
      default: false
    },
    industryDialog: {
      type: Boolean,
      default: false,
    }
  },
  data() {
    return {
      defaultProps: {
        id: 'induNum',
        label: 'induName',
        children: 'childrenList',
        isLeaf: 'leaf',
        level: 'induLevl',
        disabled: 'disabled'
      },
      loading: false,
      selection: [],
      treeData: [],
      treeTempData: [], // 原始行业数组
      defaultInduNum: [], // 存放默认展开的节点
      expandedNodes: [], // 这里存放展开的节点
      filterText: '',
      currentNode: null,
      nodeValues: [],
      nodes: {},
      breadNodes: {}, // 子级以上所有父级node
      induNums: [],
      induNames: [],
      basicForm: {},
      isVisibleTree: false,
      suprPrduName: '',
      childrenListFirst: [],
      // 重新组建树状数据
      filteredList: [{
        induNum: 'all',
        induName: '全行业',
        suprInduNum: null,
        induLevl: '1',
        childrenList: [],
        leaf: false
      }]
    }
  },
  computed: {
    getDom() {
      return v_height() * 1 - 300 + 'px'
    }
  },
  watch: {
    industryDialog: {
      handler(val, oval) {
        if (val) {
          this.init()
        }
      }
    },
    filterText(val) {
      this.$refs['tree'].filter(val)
    }
  },
  methods: {
    // 值改变触发
    inputFilterText() {
      if (this.filterText === '') {
        this.dealExpendedNodes()
      }
    },
    // 清空值触发
    clearText() {
      // if (this.dealExpendedNodes()) { this.loading = false }
      this.dealExpendedNodes()
    },
    // 处理展开的节点
    async dealExpendedNodes() {
      this.$refs['tree'].setCheckedKeys([])
      this.loanDrecNumFilter = ''
      this.loanUse = ''
      this.nodes = {}
      this.defaultInduNum = []
      this.expandedNodes = []
      this.treeData = []
      console.log('this.treeTempDataqqqqqqqqqqqq', this.treeTempData)
      console.log('this.$refs.tree.store._getAllNodes()', this.$refs['tree'].store._getAllNodes())
      this.$nextTick(() => {
        this.treeData = this.treeTempData
        /** 根据产品编号查询到的行业编码过多，全部展示展开节点严重影响性能，故取消 */
        // if (this.loanUseFromPru) {
        //   var loanUseFromPruStrArr = this.loanUseFromPru.split(',')
        //   this.defaultInduNum = loanUseFromPruStrArr
        // } else {
        //   this.defaultInduNum.push('all')
        // }
        /** 根据投向编码返现，只展开投向编码节点，其余节点不展开 */
        if (this.loanUse) {
          this.defaultInduNum.push(this.loanUse)
        } else {
          this.defaultInduNum.push('all')
        }
      })
    },
    // 树节点展开 (共三个参数，依次为：传递给 data 属性的数组中该节点所对应的对象、节点对应的 Node、节点组件本身)
    handleNodeExpand(data, node) {
      // 当前展开的节点
      let flag = false
      if (this.expandedNodes.length > 0) {
        for (let i = 0; i < this.expandedNodes.length; i++) {
          if (this.expandedNodes[i] === node) { // 判断当前节点是否存在， 存在不做处理
            flag = true
            return true
          }
        }
      }
      if (!flag) { // 不存在则存到数组里
        this.expandedNodes.push(node)
        console.log('this.expandedNodes', this.expandedNodes)
      }
    },
    handleNodeClick(data) {
      // 第二次点击相同节点，取消选中
      if (this.nodes.induNum === data.induNum) {
        this.nodes = {}
        this.$refs['tree'].setCheckedKeys([])
        return
      }
      if (!data.disabled) {
        // eslint-disable-next-line no-undef
        this.nodes = _.cloneDeep(data)
        this.$refs['tree'].setCheckedKeys([data.induNum])
        if (!data.childrenList) {
          this.breadNodes = []
          this.breadNodes = this.$refs['tree'].getNode(data.induNum)
          console.log('this.getTreeNode', this.$refs['tree'].getNode(data.induNum))
          console.log('点击this.breadNodes', this.breadNodes)
          console.log('点击this.breadNodes 第五级', this.breadNodes.key + this.breadNodes.label)
          console.log('点击this.breadNodes 第四级', this.breadNodes.parent.key + this.breadNodes.parent.label)
          console.log('点击this.breadNodes 第三级', this.breadNodes.parent.parent.key + this.breadNodes.parent.parent.label)
          console.log('点击this.breadNodes 第二级', this.breadNodes.parent.parent.parent.key + this.breadNodes.parent.parent.parent.label)
        }
      }
    },
    // 初始化
    async init() {
      console.log('this.loanUseFromPru', this.loanUseFromPru)
      this.defaultInduNum = []
      this.loading = true
      const resp = await this.dispatch(TnatsinduresourceManager.interate, {
        induNum: 'all'
      })
      if (Array.isArray(resp.data.data)) {
        // eslint-disable-next-line no-undef
        this.treeTempData = this.formatData(_.cloneDeep(resp.data.data))
        console.log('this.treeTempDataqooooooooooooooo', this.treeTempData)
        this.treeData = this.formatData(resp.data.data)
        this.$nextTick(() => {
          /** 根据产品编号查询到的行业编码过多，全部展示展开节点严重影响性能，故取消 */
          // if (this.loanUseFromPru) {
          //   var loanUseFromPruStrArr = this.loanUseFromPru.split(',')
          //   console.log('loanUseFromPruStrArr', loanUseFromPruStrArr)
          //   this.defaultInduNum = loanUseFromPruStrArr
          // } else {
          //   this.defaultInduNum.push(this.induNum)
          // }
          /** 根据投向编码返现，只展开投向编码节点，其余节点不展开 */
          // if (this.loanUse) {
          //   this.defaultInduNum.push(this.loanUse)
          // } else {
          //   this.defaultInduNum.push('all')
          // }
          if (this.loanUseFromPru && this.loanUseFromPru !== '') {
            this.$refs['tree'].filter(null)
          }
          this.nodesNextDeal()
        })
      } else {
        this.treeTempData = []
        this.treeData = []
      }
      this.loading = false
    },
    // 点击选择
    // rowClick(row, col, event) {
    //   for (let i = 0; i < this.chooseListData.length; i++) {
    //     if (this.chooseListData[i] == row) {
    //       this.chooseListData.splice(i, 1);
    //       this.$refs.clientTable.toggleRowSelection(row, false);
    //       return
    //     }
    //   }
    //   this.chooseListData.push(row);
    //   this.$refs.clientTable.toggleRowSelection(row, true);
    // },
    formatData(params) {
      const dataT = params
      dataT.map((item) => {
        if (item.childrenList) {
          item.disabled = true
          this.formatData(item.childrenList)
        }
      })
      return dataT
    },
    // 过滤节点
    filterNode(value, data) {
      // if (!value) {
      //   return true
      // } else { return data.induName.indexOf(value) !== -1 }
      // dutyId: row=='edit'?'1':'0', // 0查看 1编辑
      if (this.loanUseFromPru) {
        if (this.loanUseFromPru.includes(data.induNum)) {
          if (!value) {
            console.log('this.valuevaluevaluevalue', value)
            return true
          } else {
            return data.induName.indexOf(value) !== -1
          }
        }
        // return (
        //   this.loanUseFromPru.includes(data.induNum) &&
        //   (value ? data.induName.indexOf(value) !== -1 : true)
        // )
      } else {
        if (!value) {
          return true
        } else {
          return data.induName.indexOf(value) !== -1
        }
      }
    },
    // 节点后续处理
    nodesNextDeal() {
      if (this.loanDrecNumFilter && this.loanDrecNumFilter !== '') {
        this.filterText = this.loanDrecNumFilter
      } else this.filterText = ''
      console.log('初始化this.breadNodes ', this.breadNodes)
      if (this.loanUse && this.loanUse !== '') {
        this.$refs['tree'].setCheckedKeys([this.loanUse])
        this.breadNodes = []
        this.breadNodes = this.$refs['tree'].getNode(this.loanUse)
        this.nodes = {}
        this.nodes = {
          induNum: this.loanUse, // 五级节点编码 --对应为用贷款编码
          induName: this.breadNodes.label, // 五级节点名称（也为最底级的节点）--对应为用贷款名称
          induNameUp: this.breadNodes.parent.label, // 四级节点名称 --对应为贷款用途名称(废弃)
          induNameUpUp: this.breadNodes.parent.parent.label, // 三级节点名称 --对应为贷款投向名称(废弃)
          induNumUpUpUp: this.breadNodes.parent.parent.parent.key, // 二级节点编码 --对应为贷款投向编码(新启用)
          induNameUpUpUp: this.breadNodes.parent.parent.parent.label // 二级节点名称 --对应为贷款投向名称(新启用)
        }
        /** 根据投向编码返现，只展开投向编码节点，其余节点不展开 */
        this.defaultInduNum.push(this.loanUse)
        console.log('初始化this.breadNodessssss ', this.breadNodes)
        console.log('getCheckedNodes ', this.$refs['tree'].getCheckedNodes(true).parent)
      } else this.defaultInduNum.push('all')
    },
    // 确认按钮
    sureBtn() {
      if (this.nodes.induNum && this.nodes.induName) {
        this.$emit('backIndustryResult', this.nodes)
        this.industryDialog = false
        this.$refs['tree'].setCheckedKeys([])
        this.$emit('changeIndustryDialog', this.industryDialog)
      } else {
        this.$notify({ title: '提示', message: '请选择一条信息', type: 'warning' })
      }
    },
    // 取消按钮
    handleClose() {
      this.industryDialog = false
      this.nodes = {}
      this.treeData = []
      this.treeTempData = []
      this.filterText = ''
      this.$refs['tree'].setCheckedKeys([])
      this.$emit('changeIndustryDialog', this.industryDialog)
    },
    // 节点选中状态发生变化时的回调(共三个参数，依次为：传递给 data 属性的数组中该节点所对应的对象、节点本身是否被选中、节点的子树中是否有被选中的节点)
    handleCheckChange(data, checked, indeterminate) {
      if (checked) {
        console.log('handleCheckChange的data ', data)
        // 单选状态下
        if (this.isSignalCheck) {
          console.log('handleCheckChange的data获取node', this.$refs['tree'].getNode(data.induNum))
          this.breadNodes = []
          this.breadNodes = this.$refs['tree'].getNode(data.induNum)
          this.nodes = {}
          this.nodes = {
            induNum: data.induNum, // 五级节点编码--对应为贷款用途编码
            induName: data.induName, // 五级节点名称（也为最底级的节点）--对应为贷款用途名称
            induNumUp: this.breadNodes.parent.key, // 四级节点编码 --对应为贷款用途编码(废弃)
            induNameUp: this.breadNodes.parent.label, // 四级节点名称 --对应为贷款用途名称(废弃)
            induNumUpUp: this.breadNodes.parent.parent.key, // 三级节点编码 --对应为贷款投向编码(废弃)
            induNameUpUp: this.breadNodes.parent.parent.label, // 三级节点名称 --对应为贷款投向名称(废弃)
            induNumUpUpUp: this.breadNodes.parent.parent.parent.key, // 二级节点编码 --对应为贷款投向编码(新启用)
            induNameUpUpUp: this.breadNodes.parent.parent.parent.label // 二级节点名称 --对应为贷款投向名称(新启用)
          }
          this.$refs['tree'].setCheckedKeys([data.induNum])
        } else { // 业务要求只能为单选，else这部分废弃不维护
          if (indeterminate) {
            this.currentNode.expand()
          }
          this.induNums.push(data.induNum)
          this.induNames.push(data.induName)
          this.nodes = {
            induNum: this.induNums.join(','),
            induName: this.induNames.join(',')
          }
        }
      }
    },
    getTreeNode(node) { // 获取当前树节点和其父级节点
      if (node) {
        if (node.label !== undefined) {
          this.breadNodes.unshift(node.label) // 在数组头部添加元素
          this.getTreeNode(node.parent) // 递归
        }
      }
    },
    refreshNode(tag) {
      if (!tag.loading) {
        this.currentNode.loaded = false
        this.currentNode.expand()
      }
    },
    refreshParentNode(tag) {
      if (!tag.loading && this.currentNode && this.currentNode.parent) {
        this.currentNode.parent.loaded = false
        this.currentNode.parent.expand()
      }
    },
    getCurrentNode() {
      return this.$refs['tree'].getCurrentNode()
    },
    getCheckedKeys(leafOnly) {
      return this.$refs['tree'].getCheckedKeys(leafOnly)
    },

    getCheckedNodes(leafOnly) {
      return this.$refs['tree'].getCheckedNodes(leafOnly)
    }
  }
}
</script>

<style>
</style>

<style>
.crdt-qury-container {
  display: flex;
  height: calc(100vh - 95px);
  overflow: hidden;
}
.crdt-qury-tree {
  width: 300px;
  border-right: 1px solid #ccc;
}
.crdt-qury-table {
  flex: 1;
}
</style>
