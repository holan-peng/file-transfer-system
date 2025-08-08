<template>
	<div style="padding: 15px;" class="mod-config">
		<el-form :inline="true" :model="dataForm" @keyup.enter.native="getDataList()">
			<el-form-item>
				<el-input v-model="dataForm.name" placeholder="姓名" clearable></el-input>
			</el-form-item>
			<el-form-item>
				<!-- <el-button @click="getDataList()">查询</el-button> -->
				<el-button type="primary" icon="el-icon-search" @click="getDataList()">搜索</el-button>
				<el-button type="primary" icon="el-icon-circle-plus-outline" @click="addOrUpdateHandle()">新增</el-button>
				<!-- <el-button type="danger" @click="deleteHandle()" :disabled="dataListSelections.length <= 0">批量删除</el-button> -->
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
			<el-table-column prop="name" header-align="center" align="center" label="姓名"></el-table-column>
			<el-table-column prop="account" header-align="center" align="center" label="登录账号"></el-table-column>
            <el-table-column prop="phone" header-align="center" align="center" label="手机号"></el-table-column>
            <el-table-column prop="id_card" header-align="center" align="center" label="身份证号"></el-table-column>
            <el-table-column prop="position" header-align="center" align="center" label="职位"></el-table-column>
            <el-table-column prop="type" header-align="center" align="center" label="用户类型">
				<template slot-scope="scope">
					<span v-if="scope.row.type == '1'" size="small">管理员</span>
					<span v-if="scope.row.type == '2'" size="small">操作员</span>
				</template>
			</el-table-column>
			<el-table-column prop="is_enable" header-align="center" align="center" label="状态">
				<template slot-scope="scope">
					<el-tag v-if="scope.row.is_enable == '0'" size="small" type="danger">禁用</el-tag>
					<el-tag v-if="scope.row.is_enable == '1'" size="small" type="primary">启用</el-tag>
				</template>
			</el-table-column>
			<el-table-column fixed="right" header-align="center" align="center" width="150" label="操作" v-if="loginUserId == 1">
				<template slot-scope="scope">
					<el-button type="text" size="small" icon="el-icon-edit" @click="addOrUpdateHandle(scope.row.id)">修改</el-button>
					<el-button type="text" size="small" :icon="scope.row.is_enable == '1' ? 'el-icon-close' : 'el-icon-check'" @click="changeStatus(scope.row)">{{scope.row.is_enable == '1' ? '禁用' : '启用'}}</el-button>
					<!-- <el-button type="text" size="small" @click="deleteHandle(scope.row.ID)">删除</el-button> -->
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
		<!-- 弹窗, 新增 / 修改 -->
		<add-or-update v-if="addOrUpdateVisible" ref="addOrUpdate" @refreshDataList="getDataList"></add-or-update>
	</div>
</template>

<script>
	import AddOrUpdate from './systemUserAddOrUpdate'
	export default {
		data () {
			return {
				loginUserId: '',
				value1: true,
				dataForm: {
					name: '',
					choicesTime: ''
				},
				dataList: [],
				pageNo: 1,
				pageSize: 10,
				totalPage: 0,
				dataListLoading: false,
				dataListSelections: [],
				addOrUpdateVisible: false
			}
		},
		components: {
			AddOrUpdate
		},
		created () {
			this.loginUserId = localStorage.getItem("user_id")
			this.getDataList()
		},
		methods: {
			// 获取数据列表
			getDataList () {
				this.dataListLoading = true
				let params = {
					'pageNo': this.pageNo,
					'pageSize': this.pageSize,
					'conditions': this.dataForm.name ? "name like '%" + this.dataForm.name + "%'": ''
				}
				this.db.queryPage('sys_user', params).then(data => {
					if (data) {
						console.log(data)
						this.dataList = data.rows
						this.totalPage = data.total
					} else {
						this.dataList = []
						this.totalPage = 0
					}
					this.dataListLoading = false
					console.log(this.dataList)
				})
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
				this.addOrUpdateVisible = true
				this.$nextTick(() => {
					this.$refs.addOrUpdate.init(id)
				})
			},
			// 删除
			deleteHandle (id) {
				var ids = id ? [id] : this.dataListSelections.map(item => {
					return item.ID
				})
				this.$confirm(`确定对[id=${ids.join(',')}]进行[${id ? '删除' : '批量删除'}]操作?`, '提示', {
					confirmButtonText: '确定',
					cancelButtonText: '取消',
					type: 'warning'
				}).then(() => {
					deleteGoods({ 'ids': ids }).then((data) => {
						if (data && data.resCode === 0) {
							this.$message({
								message: '操作成功',
								type: 'success',
								duration: 1000,
								onClose: () => {
									this.getDataList()
								}
							})
						} else {
							this.$message.error(data.resDesc)
						}
					})
				}).catch(e => e)
			},
			changeStatus(row){
				if(row.account == 'admin'){
					this.$message.error('超级管理员无法被禁用!')
					return;
				}
				var enableTemp = row.is_enable == '1' ? '0' : '1'
				var sql = `update sys_user set is_enable = '${enableTemp}' where id = '${row.id}'` ;
				this.db.updateSql(sql).then(result => {
					if (result){
						this.$message.success('状态更新成功!')
						this.getDataList()
					}
				});
			}
		}
	}
</script>
