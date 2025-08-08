<template>
	<div>
		<el-dialog
      		class="dialog"
			width="50%"
			title="收文机构"
			:close-on-click-modal="false"
			@close="close"
			:visible.sync="visible">
			<el-form :inline="true" :model="dataForm" ref="dataForm" @keyup.enter.native="getDataList()">
				<el-form-item prop="org_name">
					<el-input v-model="dataForm.org_name" placeholder="机构名称" clearable></el-input>
				</el-form-item>
				<el-form-item prop="orgType">
					<el-cascader v-model="dataForm.orgType" :options="options" clearable/>
				</el-form-item>
				<el-form-item>
					<el-button type="primary" icon="el-icon-search" @click="getDataList()">查询</el-button>
					<el-button @click="resetForm('dataForm')">重置</el-button>
					<el-button type="danger" @click="batchDelete()" :disabled="dataListSelections.length <= 0">批量删除</el-button>
				</el-form-item>
			</el-form>
			<el-table
				:data="dataList"
				row-key="id"
				v-loading="dataListLoading"
				border
				style="width: 100%;"
				:default-sort = "sortFormat"
				@selection-change="selectionChangeHandle"
			>
				<el-table-column type="selection" header-align="center" align="center" width="50"></el-table-column>
				<el-table-column prop="title" header-align="center" align="center" label="文件名称"  width="240"></el-table-column>
				<el-table-column prop="orgName" header-align="center" align="center" label="机构名称"  width="200"></el-table-column>
				<el-table-column fixed="right" header-align="center" align="center" label="操作">
					<template slot-scope="scope">
						<el-button type="text" size="small" icon="el-icon-document" @click="batchDelete(scope.row.id)">删除</el-button>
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
		</el-dialog>
	</div>
</template>

<script>
	export default {
		data () {
			return {
				dataForm: {
					org_name: '',
					orgType: '',
				},
				visible: false,
				file_id: 0,
				dataList: [],
				pageNo: 1,
				pageSize: 10,
				totalPage: 0,
				dataListLoading: false,
				dataListSelections: [],
				addOrUpdateVisible: false,
				issueVisible: false,
				archiveVisible: false,
				detailsVisible: false,
				sortFormat: {
					prop:'create_time',
					order:'descending'
				},
				fileType: '1',
				options: [{
					value: '1',
					label: '纵向单位',
					children: [{
							value: '2',
							label: '自治区'
						},{
							value: '3',
							label: '地州市'
						},{
							value: '4',
							label: '县市区'
						}]
					},{
					value: '5',
					label: '横向单位',
					children: [
						{
							value: '6',
							label: '地直单位'
						},{
							value: '7',
							label: '驻和单位'
						}]
					},{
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
		methods: {
			init(id){
				this.resetForm('dataForm')
				this.getDataList(id)
			},
			// 获取数据列表
			getDataList (id) {
				this.file_id = id ? id : this.file_id
				this.visible = true
				this.dataListLoading = true
				var sql = `SELECT t5.*,t1.* ,t2.name as orgName,t3.name userName,t3.id_card, t4.name as operator,t1.create_time as operator_time
							FROM receive_record t1 
							LEFT JOIN busi_org t2 on t1.busi_org_id = t2.id
							LEFT JOIN busi_user t3 on t2.id = t3.org_id
							LEFT JOIN sys_user t4 on t1.user_id = t4.id
							LEFT JOIN receive_file t5 on t1.file_id = t5.id
							where t1.file_id = ${this.file_id} ` 
				sql += this.dataForm.org_name ? " and t2.name like '%" + this.dataForm.org_name + "%'": '';
				sql += this.dataForm.orgType.length > 1 ? " and t2.org_type = '" + this.dataForm.orgType + "'": '';
				
				sql += ` group by t1.id order by t1.create_time desc`
				this.db.querySqlPage(sql, this.pageSize, this.pageNo).then(data => {
					if (data) {
						this.dataList = data.rows
						this.totalPage = data.total
					} else {
						this.dataList = []
						this.totalPage = 0
					}
					this.dataListLoading = false
				})
			},
			// 每页数
			sizeChangeHandle (val) {
				this.pageSize = val
				this.pageNo = 1
				this.getDataList(this.file_id)
			},
			// 当前页
			currentChangeHandle (val) {
				this.pageNo = val
				this.getDataList(this.file_id)
			},
			// 多选
			selectionChangeHandle (val) {
				this.dataListSelections = val
			},
			resetForm(formName) {
				 this.$nextTick(()=>{
                    this.$refs[formName].resetFields();
                })
			},
			batchDelete(id) {
				var ids = id ? [id] : this.dataListSelections.map(item => {
					return item.id
				})
				this.$confirm(`确定对[id=${ids.join(',')}]进行[${id ? '删除' : '批量删除'}]操作?`, '提示', {
					confirmButtonText: '确定',
					cancelButtonText: '取消',
					type: 'warning'
				}).then(() => {
					let sql = `DELETE FROM receive_record where id in (${ids.join(',')})`
					this.db.deleteSql(sql).then((data) => {
						console.log(data);
						this.getDataList()
					})
				}).catch(e => e)
			},
			close(){
				this.$emit('refreshDataList')
			},
		}
	}
</script>

<style lang="scss" scoped>
 .el-dialog-div{
    height: 600px;
	overflow: auto;
	}
 
</style>