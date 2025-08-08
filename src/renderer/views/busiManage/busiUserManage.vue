<template>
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
					<!-- <el-button @click="getDataList()">查询</el-button> -->
					<el-button type="primary" icon="el-icon-search" @click="getDataList()">搜索</el-button>
					<!-- <el-button icon="el-icon-search" @click="getDataList()" circle></el-button> -->
					<el-button type="primary" icon="el-icon-circle-plus-outline" @click="addOrUpdateHandle()">新增</el-button>
					<!-- <el-button type="danger" icon="el-icon-delete" @click="deleteHandle()" :disabled="dataListSelections.length <= 0">批量删除</el-button> -->
				</el-form-item>
			</el-form>
			<el-table
				:data="dataList"
				border
				v-loading="dataListLoading"
				@selection-change="selectionChangeHandle"
				style="width: 100%;"
			>
				<el-table-column type="selection" header-align="center" align="center" width="50"></el-table-column>
				<!-- <el-table-column prop="id" header-align="center" align="center" label="ID"></el-table-column> -->
				<el-table-column prop="name" header-align="center" align="center" label="姓名" width="120" ></el-table-column>
				<el-table-column prop="phone" header-align="center" align="center" label="手机号" width="120" ></el-table-column>
				<el-table-column prop="id_card" header-align="center" align="center" label="身份证号" width="180"></el-table-column>
				<el-table-column prop="position" header-align="center" align="center" label="职位" width="120" ></el-table-column>
				<el-table-column prop="type" header-align="center" align="center" label="人员类型" width="120">
					<template slot-scope="scope">
						<el-tag v-if="scope.row.type == '1'" size="small">机要员</el-tag>
						<el-tag v-if="scope.row.type == '2'" size="small">工作人员</el-tag>
					</template>
				</el-table-column>
				<el-table-column prop="is_enable" header-align="center" align="center" label="状态">
					<template slot-scope="scope">
						<el-tag v-if="scope.row.is_enable == '0'" size="small" type="danger">禁用</el-tag>
						<el-tag v-if="scope.row.is_enable == '1'" size="small" type="primary">启用</el-tag>
					</template>
				</el-table-column>
				<el-table-column fixed="right" header-align="center" align="center" width="150" label="操作">
					<template slot-scope="scope">
						<el-button type="text" size="small" icon="el-icon-edit" @click="addOrUpdateHandle(scope.row.id, scope.row.name)">修改</el-button>
						<el-button type="text" size="small" @click="deleteHandle(scope.row.id, scope.row.is_enable)">{{scope.row.is_enable == '0' ? '启用' : '禁用'}}</el-button>
						<!-- <el-button type="text" size="small" @click="deleteHandle(scope.row.id, '1')">启用</el-button> -->
					</template>
				</el-table-column>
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
		<!-- 弹窗, 新增 / 修改 -->
		<add-or-update v-if="addOrUpdateVisible" ref="addOrUpdate" @refreshDataList="getDataList"></add-or-update>
	</div>
</template>

<script>
	import AddOrUpdate from './busiUserManageAddOrUpdate'
	import {treeDataTranslate} from '../../utils/utils'
	export default {
		data () {
			return {
				loginUserId: '',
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
			}
		},
		components: {
			AddOrUpdate
		},
		created () {
			this.loginUserId = localStorage.getItem("user_id")
			console.log(this.loginUserId);
			this.getDataList()
			this.initTree()
		},
		watch: {
			filterText(val) {
				this.$refs.orgListTree.filter(val);
			}
		},
		methods: {
			// 获取数据列表
			getDataList () {
				this.orgParentId = []
				this.getNodeChildList(this.select_node)
				this.dataListLoading = true
				let params = {
					'pageNo': this.pageNo,
					'pageSize': this.pageSize,
					'conditions': this.dataForm.name ? "name like '%" + this.dataForm.name + "%'": '' 
								+ this.select_org_id ? "org_id in (" + this.select_org_id + ")": '' 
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
				// if (!value && data.is_enable == 1){
				// 	return true;
				// }else {
				// 	return false;
				// }
				if (!value && data.is_enable == 1) return true;
        		return data.name.indexOf(value) !== -1;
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
			// 多选
			selectionChangeHandle (val) {
				this.dataListSelections = val
			},
			// 新增 / 修改
			addOrUpdateHandle (id) {
				if(!this.select_org_id){
					this.$message.error('请先选择左侧机构!')
					return
				}
				this.addOrUpdateVisible = true
				this.$nextTick(() => {
					this.$refs.addOrUpdate.init(id, this.select_org_id, this.select_org_name)
				})
			},
			// 删除
			deleteHandle (id, is_enable) {
				var ids = id ? [id] : this.dataListSelections.map(item => {
					return item.id
				})
				is_enable = is_enable == '1' ? '0' : '1' 
				this.$confirm(`确定对用户进行更新操作吗?`, '提示', {
					confirmButtonText: '确定',
					cancelButtonText: '取消',
					type: 'warning'
				}).then(() => {
					var sql = `update busi_user set is_enable = '${is_enable}' where id in (${ids})`;
					this.db.insertOne(sql);
					this.getDataList()
					this.$message.success('操作成功')
				}).catch(e => e)
			},
			// 菜单树选中
			orgListTreeCurrentChangeHandle (data, node) {
				console.log(data, node);
				this.select_node = node
				this.select_org_id = data.id
				this.select_org_name = data.name
				this.getDataList();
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
