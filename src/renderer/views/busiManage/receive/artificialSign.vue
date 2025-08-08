<template>
	<el-dialog
		width="80%"
		title="人工签收"
		:close-on-click-modal="false"
		:visible.sync="visible">
		<div style="padding: 15px;" class="mod-config">
			<el-form
				:model="dataForm"
				:rules="dataRule"
				ref="dataForm"
				@keyup.enter.native="dataFormSubmit()"
				label-width="120px">

				<el-row :gutter="24">
					<el-col :span="12">
						<el-form-item label="办理人" prop="arti_user">
							<el-select v-model="dataForm.arti_user" ref="arti_user" clearable>
								<el-option
									v-for="item in artUserOptions"
									:key="item.id"
									:label="item.name"
									:value="item.id"
								></el-option>
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item label="代收原因" prop="arti_reason">
							<el-select v-model="dataForm.arti_reason" clearable>
								<el-option
									v-for="item in reasonOptions"
									:key="item.value"
									:label="item.label"
									:value="item.value"
								></el-option>
							</el-select>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="20">
					<el-col>
						<el-form-item label="备注" prop="arti_remark">
							<el-input v-model="dataForm.arti_remark" placeholder="请填写备注" type="textarea" :rows="3"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="20" :offset="16">
					<el-col>
						<el-button @click="visible = false">取消</el-button>
						<el-button type="primary" @click="dataFormSubmit()">确定</el-button>
					</el-col>
				</el-row>
			</el-form>
		</div>
	</el-dialog>
</template>

<script>
	export default {
		data () {
			return {
				dataForm: {
					arti_user : '',
					arti_reason: '',
					arti_remark: '',
				},
				dataRule: {
					arti_user: [ 
						{ required: true, message: '请选择办理人', trigger: 'blur' },
					],
					arti_reason: [
						{ required: true, message: '请选择办理原因', trigger: 'blur' },
					],
					arti_remark: [
						{ trigger: 'blur' },
					],
				},
				visible: false,
				dataList: [],
				pageNo: 1,
				pageSize: 10,
				totalPage: 0,
				dataListLoading: false,
				signInfo: {},
				reasonOptions: [
					{
						value: '1',
						label: "呈送领导件",
					},{
						value: '2',
						label: "随行保证件",
					},{
						value: '3',
						label: "临时机构件",
					},{
						value: '4',
						label: "非机要员现场阅退",
					},{
						value: '5',
						label: "其他",
					}
				],
				artUserOptions: []
			}
		},
		methods: {
			init (signInfo){
				this.visible = true
				this.signInfo = signInfo
				this.getDataList(signInfo.busi_org_id)
				this.getartiUser()
			},
			getartiUser(){
				var sql = `SELECT * from sys_user where is_enable = '1'`
				this.db.querySqlPage(sql, this.pageSize, this.pageNo).then(data => {
					// console.log(data);
					this.artUserOptions = data ? data.rows: []
				})
			},
			dataFormSubmit(){
				this.$refs['dataForm'].validate((valid) => {
					// console.log(this.dataForm.arti_user, this.$refs.arti_user.selectedLabel);
					// return
					if (valid) {
						if(localStorage.getItem("user_id") != this.dataForm.arti_user){
							this.$confirm('办理人与当前登录人不符, 是否继续?', '提示', {
								confirmButtonText: '确定',
								cancelButtonText: '取消',
								type: 'warning'
							}).then(() => {
								this.signFor()
							}).catch(e => e);
						}else {
							this.signFor()
						}
					}
				})
			},
			signFor(){
				// console.log(this.signInfo);
				this.$confirm(`<div style='align:center;'>
					<div>文件名称：<strong>${this.signInfo.title}</strong></div>
					<div>收件单位：<strong>${this.signInfo.orgName}</strong></div>
					<div>办理人：<strong>${this.$refs.arti_user.selectedLabel}</strong></div>
					</div>`, `人工签收文件`, {
					dangerouslyUseHTMLString: true,
					confirmButtonText: '确定',
					cancelButtonText: '取消',
					type: 'warning',
					center: true
				}).then(() => {
					let nowDate = this.getNowFormatDate();
					// let sysUserId = localStorage.getItem("user_id")
					let sql = `update receive_record 
								set sign_type = '3' ,is_send = '1' , sign_time = '${nowDate}' , sign_idcard = '' 
								, sign_username = '${this.$refs.arti_user.selectedLabel}' 
								, sign_user_id = '${this.dataForm.arti_user}'
								, arti_reason = '${this.dataForm.arti_reason}'
								, arti_remark = '${this.dataForm.arti_remark}'
								where id in (${this.signInfo.id})`
					let updateFilesql = `update receive_file set is_activate = '1'  where id in (${this.signInfo.file_id})`
					this.db.updateSql(updateFilesql).then(result => {
						if (result){
							this.db.updateSql(sql).then(result => {
								if (result){
									this.$message.success('操作更新成功!')
									this.visible = false
									this.$emit('artificialSignCallback')
								}
							});
						}
					});
					
				}).catch(e => e)
			},
			// 获取数据列表
			getDataList (orgId) {
				var sql = `SELECT * from busi_user where is_enable = '1' and org_id = '${orgId}'`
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