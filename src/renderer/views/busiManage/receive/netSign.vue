<template>
	<el-dialog
		width="80%"
		title="网签"
		:close-on-click-modal="false"
		:visible.sync="visible">
		<div style="padding: 15px;" class="mod-config">
			<el-table
				:data="dataList"
				border
				v-loading="dataListLoading"
				style="width: 100%;"
			>
				<!-- <el-table-column type="selection" header-align="center" align="center" width="50"></el-table-column> -->
				<!-- <el-table-column prop="id" header-align="center" align="center" label="ID"></el-table-column> -->
				<el-table-column prop="name" header-align="center" align="center" label="姓名" width="120" ></el-table-column>
				<el-table-column prop="phone" header-align="center" align="center" label="手机号" width="200" ></el-table-column>
				<el-table-column prop="id_card" header-align="center" align="center" label="身份证号" width="280"></el-table-column>
				<el-table-column prop="type" header-align="center" align="center" label="人员类型">
					<template slot-scope="scope">
						<el-tag v-if="scope.row.type == '1'" size="small">机要员</el-tag>
						<el-tag v-if="scope.row.type == '2'" size="small">工作人员</el-tag>
					</template>
				</el-table-column>
				<el-table-column prop="position" header-align="center" align="center" label="职位" width="120" ></el-table-column>
				<el-table-column fixed="right" header-align="center" align="center" width="300" label="操作">
					<template slot-scope="scope">
						<el-button type="text" size="small" icon="el-icon-document" @click="signFor(scope.row)" :disabled="scope.row.is_send == 1">签收</el-button>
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
		</div>
	</el-dialog>
</template>

<script>
	export default {
		data () {
			return {
				dataForm: {
					name: '',
					idcard: '',
					title: '',
					type: '',
					level: '',
					security_level: '',
					org_name: '',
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
				sortFormat: {
					prop:'create_time',
					order:'descending'
				},
				signInfo: {}
			}
		},
		methods: {
			init (signInfo){
				this.visible = true
				this.signInfo = signInfo
				this.getDataList(signInfo.busi_org_id)
			},
			signFor(row){
				console.log(row);
				this.$confirm(`<div style='align:center;'>
							<div>文件名称：<strong>${this.signInfo.title}</strong></div>
							<div>收件单位：<strong>${row.org_name}</strong></div>
							<div>收件人：<strong>${row.name}</strong></div>
							<div>收件人身份证号：<strong>${row.id_card}</strong></div>
							<div>办理人员：<strong>${localStorage.getItem("name")}</strong></div>
							</div>`, `网签文件`, {
					dangerouslyUseHTMLString: true,
					confirmButtonText: '确定',
					cancelButtonText: '取消',
					type: 'warning',
					center: true
				}).then(() => {
					let nowDate = this.getNowFormatDate();
					let sysUserId = localStorage.getItem("user_id")
					let sql = `update receive_record 
								set sign_type = '2' ,is_send = '1' ,  sign_time = '${nowDate}' , sign_idcard = '${row.id_card}' , sign_username = '${row.name}' , sign_user_id = '${sysUserId}'
								where id in (${this.signInfo.id})`
					// console.log(sql);
					this.db.updateSql(sql).then(result => {
						if (result){
							this.$message.success('操作更新成功!')
							this.visible = false
							this.$emit('netsignCallback')
						}
					});
				}).catch(e => e)
			},
			// 获取数据列表
			getDataList (orgId) {
				var sql = `SELECT busi_user.*,busi_org.name as org_name 
							from busi_user left join busi_org on busi_user.org_id = busi_org.id 
							where  busi_user.is_enable = '1' and busi_user.org_id = '${orgId}'`
				if(this.signInfo.type == '2' || this.signInfo.type == '-2'){
					sql += ` and busi_user.type = '1'`
				}
				console.log(sql);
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
		}
	}
</script>