<template>
	<el-dialog
		width="80%"
		title="下发机构选择"
		:close-on-click-modal="false"
		:visible.sync="visible">
		<div style="padding: 15px;" class="mod-config">
			<div style="padding: 15px;" class="mod-config">
                <el-row :gutter="20">
                    <el-col :span="6">
                        <el-input
                            placeholder="输入关键字进行过滤"
                            v-model="filterText">
                        </el-input>
                        <el-tree
                            :data="orgList"
                            :props="orgListTreeProps"
                            node-key="id"
                            ref="orgListTree"
                            style="border:1px #dcdfe6 solid;border-top:none;"
                            @current-change="orgListTreeCurrentChangeHandle"
                            :default-expand-all="true"
                            :highlight-current="true"
                            :filter-node-method="filterNode"
                            :expand-on-click-node="false">
                        </el-tree>
                    </el-col>
                    <el-col :span="18">
                    <el-form :inline="true" :model="dataForm" @keyup.enter.native="getDataList()">
                        <el-form-item>
                            <el-input v-model="dataForm.name" placeholder="姓名" clearable></el-input>
                        </el-form-item>
                        <el-form-item>
                            <el-button type="primary" icon="el-icon-search" @click="getDataList()">搜索</el-button>
                        </el-form-item>
                    </el-form>
                    <el-table
						ref="multipleTable"
                        :data="dataList"
                        border
                        v-loading="dataListLoading"
						@selection-change="updatehandleSelectionChange"
						@select="select"
						@select-all="selectAll"
                        style="width: 100%;"
                    >
                        <el-table-column type="selection" header-align="center" align="center" width="50"></el-table-column>
                        <!-- <el-table-column prop="id" header-align="center" align="center" label="ID"></el-table-column> -->
                        <el-table-column prop="name" header-align="center" align="center" label="姓名" width="120" ></el-table-column>
                        <el-table-column prop="phone" header-align="center" align="center" label="手机号" width="120" ></el-table-column>
                        <el-table-column prop="id_card" header-align="center" align="center" label="身份证号" width="180"></el-table-column>
                        <el-table-column prop="position" header-align="center" align="center" label="职位" width="120" ></el-table-column>
                    </el-table>
                    <el-pagination
                        @size-change="sizeChangeHandle"
                        @current-change="currentChangeHandle"
                        :current-page="pageNo"
                        :page-sizes="[10, 20, 50, 100]"
                        :page-size="pageSize"
                        :total="totalPage"
                        layout="total, sizes, prev, pager, next, jumper"
                    ></el-pagination>
                    </el-col>
                </el-row>
				<el-row :gutter="20">
					<el-col :span="8" :offset="12">
						<el-button type="primary" @click="chooseCallback()">确认</el-button>
					</el-col>
				</el-row>
            </div>
		</div>
	</el-dialog>
</template>

<script>
	import {treeDataTranslate} from '../../../utils/utils'
	export default {
		data () {
			return {
				visible: false,
				dataForm: {
					name: '',
					choicesTime: ''
				},
				dataList: [],
				orgParentId: [],
				pageNo: 1,
				pageSize: 10,
				totalPage: 0,
				dataListLoading: false,
				dataListSelections: [],
				addOrUpdateVisible: false,
				orgList: [],
				orgListTreeProps: {
					label: 'name',
					children: 'children'
				},
				select_node: {},
				select_org_id: '',
				select_org_name: '',
				isEnable: 1,
				filterText:'',
				checkOrgIds: {},
			}
		},
		created () {
			this.getDataList()
			this.initTree()
		},
		watch: {
			filterText(val) {
				this.$refs.orgListTree.filter(val);
			}
		},
		methods: {
			chooseCallback(){
				
			},
			// 菜单树选中
			orgListTreeCurrentChangeHandle (data, node) {
				this.select_node = node
				this.select_org_id = data.id
				this.select_org_name = data.name
				this.getDataList();
				// this.$nextTick(() => {
				// 	console.log(this.checkOrgIds[this.select_org_id]);
				// 	this.$refs.multipleTable.toggleRowSelection(this.checkOrgIds[this.select_org_id], true);
				// });
			},
			select(selection, row) {
				if (selection.length > 1) {
					let del_row = selection.shift()
					this.$refs.multipleTable.toggleRowSelection(del_row, false)
				}
				this.checkOrgIds[row.org_id] = selection[0]
			},
			selectAll(selection){
				if (selection.length > 1) {
					selection.length = 1
				}
			},
			updatehandleSelectionChange(val){
				// this.dataListSelections = val
			},
			init(){
				this.visible = true
			},
			// 获取数据列表
			getDataList () {
				this.orgParentId = []
				this.getNodeChildList(this.select_node)
				this.dataListLoading = true
				let codi = this.dataForm.name ? " and name like '%" + this.dataForm.name + "%'": '' 
								+ this.select_org_id ? " and org_id in (" + this.orgParentId + ")": '' 
				let params = {
					'pageNo': this.pageNo,
					'pageSize': this.pageSize,
					'conditions': "is_enable = '1'"  + codi
								
				}
				this.db.queryPage('busi_user', params).then(data => {
					if (data) {
						this.dataList = data.rows
						this.totalPage = data.total
					} else {
						this.dataList = []
						this.totalPage = 0
					}
					this.dataListLoading = false
				});
			},
			initTree(){
				var sql = `select * from busi_org`;
				this.db.execSQL(sql).then(data => {
					if (data){
						this.orgList = treeDataTranslate(data)
					}
				});
			},
			filterNode(value, data) {
				if (!value && data.is_enable == 1){
					return true;
				}else {
					return false;
				}
			},
			// 每页数
			sizeChangeHandle (val) {
				this.pageSize = val
				this.pageNo = 1
				this.getDataList()
			},
			// 当前页
			currentChangeHandle (val) {
				this.pageNo = val
				this.getDataList()
			},
			getNodeChildList(parentNode){
				if(parentNode && parentNode.isLeaf){
					this.orgParentId.push(parentNode.key)
				}else if(parentNode.childNodes){
					var childNode = parentNode.childNodes
					childNode.forEach(element => {
						this.getNodeChildList(element)
					});
				}
			}
		}
	}
</script>
