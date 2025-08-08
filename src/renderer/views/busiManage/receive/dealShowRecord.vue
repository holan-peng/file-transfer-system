<template>
	<div>
		<el-dialog
      		class="dialog"
			width="80%"
			title="收文记录"
			:close-on-click-modal="false"
			@close="close"
			:visible.sync="visible">
			<div style="padding: 15px;" class="mod-config el-dialog-div" >
				<el-form :inline="true" :model="dataForm" ref="dataForm" @keyup.enter.native="getDataList()">
					<!-- <el-form-item prop="name">
						<el-input v-model="dataForm.name" placeholder="姓名" clearable></el-input>
					</el-form-item>
					<el-form-item prop="idcard">
						<el-input v-model="dataForm.idcard" placeholder="身份证号" clearable></el-input>
					</el-form-item> -->
					<el-form-item prop="org_name">
						<el-input v-model="dataForm.org_name" placeholder="机构名称" clearable></el-input>
					</el-form-item>
					<el-form-item>
						<!-- <el-button type="primary" icon="el-icon-zoom-in" @click="readIdCard()">读取身份证</el-button> -->
						<el-button type="primary" icon="el-icon-search" @click="getDataList()">查询</el-button>
						<el-button type="primary" @click="batchDealHandle(2)" :disabled="dataListSelections.length <= 0">批量清退</el-button>
						<el-button type="primary" @click="batchDealHandle(3)" :disabled="dataListSelections.length <= 0">批量存档</el-button>
						<el-button @click="resetForm('dataForm')">重置</el-button>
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
					<el-table-column type="selection" header-align="center" align="center" width="50" :selectable="checkSelect"></el-table-column>
					<el-table-column prop="orgName" header-align="center" align="center" label="收电单位"  width="240"></el-table-column>
					<el-table-column prop="operator_time" header-align="center" align="center" label="发文时间"  width="200"></el-table-column>
					<el-table-column prop="is_send" header-align="center" align="center" label="是否办理" width="80">
						<template slot-scope="scope">
							<el-tag v-if="scope.row.is_send == '1'" size="small" type="primary">是</el-tag>
							<el-tag v-else size="small" type="warning">否</el-tag>
						</template>
					</el-table-column>
					<el-table-column prop="is_archive" header-align="center" align="center" label="是否存档" width="80">
						<template slot-scope="scope">
							<el-tag v-if="scope.row.is_archive == '0' && scope.row.is_repel != '1'" size="small" type="warning">否</el-tag>
							<el-tag v-if="scope.row.is_archive == '1'" size="small" type="primary">是</el-tag>
							<el-tag v-if="scope.row.is_repel == '1'" size="small" type="warning">否</el-tag>
						</template>
					</el-table-column>
					<el-table-column prop="is_repel" header-align="center" align="center" label="是否清退" width="80">
						<template slot-scope="scope">
							<el-tag v-if="scope.row.is_repel == '0' && scope.row.is_archive != '1'" size="small" type="warning">否</el-tag>
							<el-tag v-if="scope.row.is_repel == '1'" size="small" type="primary">是</el-tag>
							<el-tag v-if="scope.row.is_archive == '1'" size="small" type="warning">否</el-tag>
						</template>
					</el-table-column>
					<el-table-column prop="is_send" header-align="center" align="center" label="是否不领取" width="80">
						<template slot-scope="scope">
							<el-tag v-if="scope.row.is_send == '4'" size="small" type="primary">是</el-tag>
							<el-tag v-else size="small" type="warning">否</el-tag>
						</template>
					</el-table-column>
					<el-table-column prop="is_send" header-align="center" align="center" label="是否逾期" width="80">
						<template slot-scope="scope">
							<el-tag v-if="scope.row.is_send == '5'" size="small" type="primary">是</el-tag>
							<el-tag v-else size="small" type="warning">否</el-tag>
						</template>
					</el-table-column>
					<el-table-column prop="sign_username" header-align="center" align="center" label="收件人"  width="120"></el-table-column>
					<el-table-column prop="operator" header-align="center" align="center" label="操作员" width="120"></el-table-column>
					<el-table-column prop="remark" header-align="center" align="center" show-overflow-tooltip label="备注" width="200"></el-table-column>
					<el-table-column fixed="right" header-align="center" align="center" width="300" label="操作">
						<template slot-scope="scope">
							<el-button type="text" size="small" icon="el-icon-document" @click="detailsHandle(scope.row.file_id, scope.row.id)">详情</el-button>
							<el-button type="text" size="small" icon="el-icon-scissors" @click="dealHandle(2, scope.row)" :disabled=" scope.row.is_repel == 1 || scope.row.is_archive == 1">清退</el-button>
							<el-button type="text" size="small" icon="el-icon-collection" @click="dealHandle(3, scope.row)" :disabled=" scope.row.is_archive == 1 || scope.row.is_repel == 1">存档</el-button>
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
				<issue v-if="issueVisible" ref="issue" @refreshDataList="getDataList"></issue>
				<archive v-if="archiveVisible" ref="archive" @refreshDataList="getDataList"></archive>
			</div>
		</el-dialog>
		<details-show v-if="detailsVisible" ref="details" @refreshDataList="getDataList"></details-show>
	</div>
</template>

<script>
	import detailsShow from './receiveFileManageDetails'
	export default {
		components: {
			detailsShow
		},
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
				detailsVisible: false,
				sortFormat: {
					prop:'create_time',
					order:'descending'
				},
				fileType: '1'
			}
		},
		methods: {
			checkSelect(row, index){
				return !(row.is_send == 0 || row.is_repel == 1 || row.is_archive == 1)
			},
			init(id, fileType){
				this.resetForm('dataForm')
				this.getDataList(id, fileType)
			},
			// 详情
			detailsHandle (fileId, recordId) {
				this.detailsVisible = true
				this.$nextTick(() => {
					this.$refs.details.init(fileId, recordId)
				})
			},
			// 获取数据列表
			getDataList (id, fileType) {
				this.fileType = fileType ? fileType : this.fileType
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
				sql += this.dataForm.idcard ? " and (t3.id_card like '%" + this.dataForm.idcard + "%')": '';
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
			readIdCard(){
				const loading = this.$loading({
					lock: true,
					text: 'Loading',
					spinner: 'el-icon-loading',
					background: 'rgba(0, 0, 0, 0.7)'
				});
				// this.dataForm.idcard = '652901199210304037'
				// this.dataForm.name = '杨阳'
				// loading.close();
				this.$http.post('http://127.0.0.1:18889/api/connect').then(response => {
					if(response.status != 200){
						this.$message.error(`读卡器连接失败，请检查端口或读卡程序是否启动：${response.statusText}`)
					}else {
						this.$http.post('http://127.0.0.1:18889/api/readCard').then(response => {
							if(response.status != 200){
								this.$message.error(`读卡失败：${response.statusText}`)
							}else {
								let resBody = response.body
								if(resBody.resultFlag != 0){
									this.$message.error(`读卡失败：${resBody.errorMsg}`)
								}else {
									let idcard = resBody.resultContent
									this.dataForm.idcard = idcard.certNumber
									this.dataForm.name = idcard.partyName
								}
							}
							loading.close();
						}, response => {
							console.log(response);     
						});
					}
				}, response => {
					console.log(response);
					loading.close();
					this.$message.error(`身份证读卡器连接失败`)
				});
			},
			batchDealHandle(type){
				let ids = this.dataListSelections.map(row => {
					return row.id
				})
				let sql = ``
				let nowDate = this.getNowFormatDate();
				let sysUserId = localStorage.getItem("user_id")
				let userIdcard = this.dataForm.idcard
				let name = this.dataForm.name
				if(type == 2){
					sql = `update receive_record 
						set is_repel = '1' 
						,  deal_time = '${nowDate}' 
						, deal_idcard = '${userIdcard}' 
						, deal_username = '${name}' 
						, deal_user_id = '${sysUserId}'
						where id in (${ids.join(',')})`
				}else {
					sql = `update receive_record 
						set is_archive = '1' 
						,  archive_time = '${nowDate}' 
						, archive_idcard = '${userIdcard}' 
						, archive_username = '${name}' 
						, archive_user_id = '${sysUserId}'
						where id in (${ids.join(',')})`
				}
				console.log(sql);
				this.$confirm(`此操作将批量处理文件, 是否继续?`, '提示', {
					confirmButtonText: '确定',
					cancelButtonText: '取消',
					type: 'warning'
				}).then(() => {
					this.db.updateSql(sql).then(result => {
					if (result){
							this.$message.success('批量操作更新成功!')
							this.resetForm('dataForm')
							this.getDataList(this.file_id)
						}
					});
				}).catch(e => e)
			},
			dealHandle (action, row) {
				new Promise(resolve => {
					row.action = action
					resolve(row)
				}).then((row) => {
					this.$confirm(`<div style='align:center;'>
								<div>文件名称：<strong>${row.title}</strong></div>
								<div>${action == 2 ? '清退单位' : '存档单位'}：<strong>${row.orgName}</strong></div>
								<div>办理人员：<strong>${localStorage.getItem("name")}</strong></div>
							   </div>`, `${action == 2 ? '清退文件' : '存档文件'}`, {
						dangerouslyUseHTMLString: true,
						confirmButtonText: '确定',
						cancelButtonText: '取消',
						center: true,
						type: 'warning'
					}).then(() => {
						let sql = ``
						let nowDate = this.getNowFormatDate();
						let sysUserId = localStorage.getItem("user_id")
						let userIdcard = this.dataForm.idcard
						let name = this.dataForm.name
						if(row.action == 2) {
							// 清退
							sql = `update receive_record 
									set is_repel = '1' 
									,  deal_time = '${nowDate}' 
									, deal_idcard = '${userIdcard}' 
									, deal_username = '${name}' 
									, deal_user_id = '${sysUserId}'
									where id = '${row.id}'`
						}else if(row.action == 3) {
							console.log('存档开始');
							// 存档
							sql = `update receive_record 
									set is_archive = '1' 
									,  archive_time = '${nowDate}' 
									, archive_idcard = '${userIdcard}' 
									, archive_username = '${name}' 
									, archive_user_id = '${sysUserId}'
									where id = '${row.id}'`
						}else if(row.action == 4) {
							// 呈批
							sql = `update receive_record 
									set is_instructions = '1' 
									,  inst_time = '${nowDate}' 
									, inst_idcard = '${userIdcard}' 
									, inst_username = '${name}' 
									, inst_user_id = '${sysUserId}'
									where id = '${row.id}'`
						}else {
							this.$message.error(`操作代码【${row.action}】代码错误，请刷新页面！`)
						}
						// console.log(sql);
						this.db.updateSql(sql).then(result => {
							if (result){
								this.$message.success('操作更新成功!')
								this.resetForm('dataForm')
								this.getDataList(this.file_id)
							}
						});
					}).catch(e => e)
				})
			},
			idCardSign(action, row){
				new Promise(resolve => {
					// this.readIdCard()
					row.action = action
					resolve(row)
				}).then((row) => {
					if(row.type == '2' || row.type == '-2'){
						// 机密文件校验身份证和姓名
						let names = []
						let idcards = []
						this.db.execSQL(`SELECT name,id_card from busi_user where org_id = ${row.busi_org_id} and is_enable = '1' and type = '1'`).then(result => {
							result.forEach(element => {
								names.push(element.name)
								idcards.push(element.id_card)
							});
							if(names.indexOf(this.dataForm.name) < 0 || idcards.indexOf(this.dataForm.idcard) < 0){
								this.$message.error(`机密文件身份证不匹配！`)
								return
							}else {
								this.$confirm(`<div style='align:center;'>
											<div>标题：<strong>${row.title}</strong></div>
											<div>姓名：<strong>${this.dataForm.name}</strong></div>
											<div>身份证号：<strong>${this.dataForm.idcard}</strong></div>
										</div>`, `${action == 1 ? '办理文件' : ''}`, {
									dangerouslyUseHTMLString: true,
									confirmButtonText: '确定',
									cancelButtonText: '取消',
									type: 'warning',
									center: true
								}).then(() => {
									let nowDate = this.getNowFormatDate();
									let sysUserId = localStorage.getItem("user_id")
									let userIdcard = this.dataForm.idcard
									let name = this.dataForm.name
									let sql = `update receive_record 
												set sign_type = '1' , is_send = '1' ,  sign_time = '${nowDate}' , sign_idcard = '${userIdcard}' , sign_username = '${name}' , sign_user_id = '${sysUserId}'
												where id = '${row.id}'`
									// console.log(sql);
									this.db.updateSql(sql).then(result => {
										if (result){
											this.$message.success('操作更新成功!')
											this.resetForm('dataForm')
											this.getDataList(this.file_id)
										}
									});
								}).catch(e => e)
							}
						})
					}else {
						this.$confirm(`<div style='align:center;'>
							<div>标题：<strong>${row.title}</strong></div>
							<div>姓名：<strong>${this.dataForm.name}</strong></div>
							<div>身份证号：<strong>${this.dataForm.idcard}</strong></div>
							</div>`, `${action == 1 ? '办理文件' : ''}`, {
							dangerouslyUseHTMLString: true,
							confirmButtonText: '确定',
							cancelButtonText: '取消',
							type: 'warning',
							center: true
						}).then(() => {
							let nowDate = this.getNowFormatDate();
							let sysUserId = localStorage.getItem("user_id")
							let userIdcard = this.dataForm.idcard
							let name = this.dataForm.name
							let sql = `update receive_record 
										set sign_type = '1' , is_send = '1' ,  sign_time = '${nowDate}' , sign_idcard = '${userIdcard}' , sign_username = '${name}' , sign_user_id = '${sysUserId}'
										where id = '${row.id}'`
							// console.log(sql);
							this.db.updateSql(sql).then(result => {
								if (result){
									this.$message.success('操作更新成功!')
									this.resetForm('dataForm')
									this.getDataList(this.file_id)
								}
							});
						}).catch(e => e)
					}
					
				})
			},
			archiveHandle (id) {
				var ids = id ? [id] : this.dataListSelections.map(item => {
					return item.id
				})
				this.archiveVisible = true
				this.$nextTick(() => {
					this.$refs.archive.init(ids)
				})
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