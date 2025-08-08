<template>
  <el-dialog title="机构选择" :visible.sync="orgDialogShow" width="55%" :before-close="handleClose" center>
    <div class="top-block">
      <el-row :gutter="24">
        <el-col :span="8">
          <el-input v-model="filterText" placeholder="输入关键字进行过滤" style="margin-bottom: 10px" clearable />
        </el-col>
        <el-col :span="8">
          <el-cascader v-model="dataForm.org_type" placeholder="请选择机构类型" :options="options" @change="change" clearable>
          </el-cascader>
        </el-col>
        <el-col :span="8">
          <el-button type="primary" @click="selectAll">全选</el-button>
        </el-col>
      </el-row>
      <!-- <el-scrollbar style="height:calc(100vh - 215px)"> -->
      <div>
        <el-scrollbar style="height:600px">
          <el-tree :data="orgList" show-checkbox default-expand-all node-key="id" ref="tree" highlight-current
            :props="defaultProps" :default-checked-keys="defaultOrgIds" @node-click="handleNodeClick"
            :filter-node-method="filterNode" @check-change="handleCheckChange">
          </el-tree>
        </el-scrollbar>
      </div>
      <!-- </el-scrollbar> -->
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button type="primary" @click="sureBtn">确认</el-button>
      <el-button type="primary" @click="handleClose">取消</el-button>
    </span>
    <!-- <div class="text-center mt-20">
      
    </div> -->
  </el-dialog>
</template>

<script>
import { treeDataTranslate } from '../../../utils/utils'
export default {
  props: {
    orgDialogShow: {
      type: Boolean,
      default: false,
    }
  },
  data() {
    return {
      dataForm: {
        org_type: ''
      },
      searchOrgType: '',
      defaultOrgIds: [],
      defaultProps: {
        id: 'id',
        label: 'name',
        children: 'children'
      },
      loading: false,
      orgList: [],
      filterText: '',
      currentNode: null,
      orgIds: [],
      orgNames: [],
      options: [{
        value: '1',
        label: '纵向单位',
        children: [{
          value: '2',
          label: '自治区'
        }, {
          value: '3',
          label: '地州市'
        }, {
          value: '4',
          label: '县市区'
        }]
      }, {
        value: '5',
        label: '横向单位',
        children: [
          {
            value: '6',
            label: '地直单位'
          }, {
            value: '7',
            label: '驻和单位'
          }]
      }, {
        value: '8',
        label: '其他单位',
        children: [
          {
            value: '9',
            label: '手动录入'
          }]
      },
      ],
    }
  },
  watch: {
    filterText(val) {
      this.$refs.tree.filter(val);
    }
  },
  mounted() {
    // this.init()
    // this.$refs.tree.setCheckedKeys([])
  },
  created() {
    // this.init()
    // this.$refs.tree.setCheckedKeys([])
  },
  methods: {
    selectAll(){
      let checkOrgIds = []
      this.orgList.map(temp => {
        checkOrgIds.push(temp.id)
      })
      this.$refs.tree.setCheckedKeys([])
      this.$refs.tree.setCheckedKeys(checkOrgIds);
    },
    filterNode(value, data) {
      if (!value) return true;
      return data.name.indexOf(value) !== -1;
    },
    handleNodeClick(data) {
      
    },
    // 初始化
    async init(checkOrgIdList, isUpdate) {
      var sql = `select * from busi_org where is_enable = '1'`;
      if (this.searchOrgType != '') {
        sql += ` and org_type = '${this.searchOrgType}'`
      }
      this.db.execSQL(sql).then(data => {
        if(checkOrgIdList && isUpdate){
          checkOrgIdList.forEach(t1 => {
            data.forEach(t2 => {
              if(t1 == t2.id){
                t2.disabled = true
              }
            })
          })
        }
        if (data) {
          this.orgList = treeDataTranslate(data)
          // this.defaultOrgIds = checkOrgIdList
        }
      });
    },
    setDisableNodes(checkOrgIdList){

    },
    // 确认按钮
    sureBtn() {
      this.$emit('backOrgResult', this.orgIds, this.orgNames)
      this.$emit('changeOrgDialogShow', false)
      this.filterText = ''
      this.searchOrgType = ''
      this.orgIds = []
      this.orgNames = []
    },
    // 取消按钮
    handleClose() {
      this.filterText = ''
      this.searchOrgType = ''
      this.dataForm.org_type = ''
      this.$refs.tree.setCheckedKeys([]);
      this.$emit('changeOrgDialogShow', false)
    },
    handleCheckChange(data, checked, indeterminate) {
      if(!checked && !data.children){
        this.orgIds = this.removeList(this.orgIds, data.id)
        this.orgNames = this.removeList(this.orgNames, data.name)
      }
      if (checked && !data.children && !data.children) {
        if(this.orgIds.indexOf(data.id) == -1){
          this.orgIds.push(data.id)
          this.orgNames.push(data.name)
        }
      }
    },
    change(ids) {
      this.searchOrgType = ids.join(',')
      this.init()
    },
    removeList(arr, elem){
      var index = arr.indexOf(elem);
      if (index > -1) {
        arr.splice(index, 1);
      }
      return arr
    },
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
