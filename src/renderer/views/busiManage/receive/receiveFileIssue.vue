<template>
	<el-dialog
		:title="!dataForm.id ? '办理【' + dataForm.title + '】' : '-'"
		:close-on-click-modal="false"
		:visible.sync="visible">
		<el-form
			:model="dataForm"
			:rules="dataRule"
			ref="dataForm"
			@keyup.enter.native="dataFormSubmit()"
			label-width="130px">

				<el-row :gutter="24">
					<el-col>
						<el-form-item label="标题（内容摘要）" prop="title">
							<el-input v-model="dataForm.title" placeholder="标题（内容摘要）" disabled></el-input>
						</el-form-item>
					</el-col>
				</el-row>

				<el-row :gutter="24">
					<el-col>
						<el-form-item label="来电单位" prop="receive_org">
							<el-input v-model="dataForm.receive_org" placeholder="来电单位" disabled></el-input>
						</el-form-item>
					</el-col>
				</el-row>

				<el-row :gutter="24">
					<el-col>
						<el-form-item label="发文机号" prop="send_code">
							<el-input v-model="dataForm.send_code" placeholder="请填写发文机号"></el-input>
						</el-form-item>
					</el-col>
				</el-row>

				<el-row :gutter="24">
					<el-col>
						<el-form-item label="收文单位" prop="orgRecord">
							<!-- <el-input placeholder="输入关键字进行过滤" v-model="filterText"></el-input> -->
							<el-popover
							ref="orgListPopover"
							placement="bottom-start"
							trigger="click">
							<el-input
								placeholder="输入关键字进行过滤"
								v-model="filterText"
								clearable>
							</el-input>
							<el-tree
								:data="orgList"
								:props="orgListTreeProps"
								node-key="id"
								ref="orgListTree"
								@check-change="orgListTreeCurrentChangeHandle"
								:default-expand-all="true"
								:highlight-current="true"
								:expand-on-click-node="false"
								:filter-node-method="filterNode"
								show-checkbox>
							</el-tree>
							</el-popover>
							<el-input v-model="dataForm.orgRecord" v-popover:orgListPopover :readonly="true" placeholder="请选择收文单位" class="org-list__input" :disabled="dataForm.id > 0"></el-input>
						</el-form-item>
					</el-col>
				</el-row>

				<el-row :gutter="24">
					<el-col>
						<el-form-item label="备注" prop="remark">
							<el-input v-model="dataForm.remark" placeholder="备注"></el-input>
						</el-form-item>
					</el-col>
				</el-row>

		</el-form>
		<span slot="footer" class="dialog-footer">
			<el-button @click="visible = false">取消</el-button>
			<!-- <el-button type="primary" @click="submitAndSign()">办理并签收</el-button> -->
			<el-button type="primary" @click="dataFormSubmit()">办理</el-button>
		</span>
	</el-dialog>
</template>

<script>
	import {treeDataTranslate} from '../../../utils/utils'
	export default {
		data () {
			return {
				orgList: [],
				checkOrgIdList: [],
				filterText: '',
				visible: false,
				dataForm:{
					title: '',
					receive_org: '',
					receive_orgfile_id: 0,
					orgRecord: '',
					send_code: '',
					remark: '',
				},
				
				dataRule: {
					send_code: [
						{ required: true, message: '发文机号不能为空', trigger: 'change' }
					],
					orgRecord: [
						{ required: true, message: '收文单位不能为空', trigger: 'change' }
					],
				},
				orgListTreeProps: {
					label: 'name',
					children: 'children'
				},
			}
		},
		watch: {
			filterText(val) {
				this.$refs.orgListTree.filter(val);
			}
		},
		methods: {
			init (id, title, receive_org, code) {
				this.dataForm.title = title
				this.dataForm.receive_org = receive_org
				this.dataForm.file_id = id
				this.dataForm.send_code = code
				this.visible = true
				var sql = `SELECT busi_org_id FROM receive_record WHERE file_id = '${id}'`;
				this.db.execSQL(sql).then(isSelect => {
					if (isSelect){
						var orgSql = `select * from busi_org where is_enable = '1'`;
						this.db.execSQL(orgSql).then(data => {
							isSelect.forEach(t1 => {
								data.forEach(t2 => {
									if(t1.busi_org_id == t2.id){
										t2.disabled = true
									}
								})
							})
							if (data){
								this.orgList = treeDataTranslate(data)
							}
						});
						
					}
				});
				this.dataForm.batch_id = new Date().getTime()
			},
			// 表单提交
			dataFormSubmit () {
				this.$refs['dataForm'].validate((valid) => {
					if (valid) {
						// 1.遍历orgList
						this.checkOrgIdList.forEach(orgId => {
							// 2.查询org下的签收人
							let finUserInfoSql = "select * from busi_user where org_id = '" + orgId + "'";
							this.db.execSQL(finUserInfoSql).then(result => {
								if(result.length <= 0){
									return
								}
								let userId = result[0].id
								if(userId){
									// 3.插入数据
									let nowDate = this.getNowFormatDate();
									var sql = "insert into receive_record ('file_id','busi_org_id','busi_user_id','send_code','is_send','is_archive','is_repel', 'remark','user_id','create_time') values ( " + 
										"'" + this.dataForm.file_id + "'," +
										"'" + orgId + "'," +
										"'" + userId + "'," +
										"'" + this.dataForm.send_code + "'," +
										"'" + 0 + "'," + // 是否办理
										"'" + 0 + "'," + // 是否存档
										"'" + 0 + "'," + // 是否清退
										"'" + this.dataForm.remark + "'," +
										"'" + localStorage.getItem("user_id") + "'," +
										"'" + nowDate + "'" + ")";
									this.db.insertOne(sql).then(result => {
										if (result){
											this.visible = false
										}else {
											this.$message.error('操作失败，请重试或联系管理员！')
										}
									});
								}else {
									this.$message.error('操作失败，机构' + orgId + '不存在机要员！');
								}
								this.$message({
									message: '操作成功',
									type: 'success',
									duration: 1000,
									onClose: () => {
										this.visible = false
										this.$emit('refreshDataList')
									}
								})
							});
						})
					}
				})
			},
			submitAndSign(){
				this.$refs['dataForm'].validate((valid) => {
					if (valid) {
						// 1.遍历orgList
						this.checkOrgIdList.forEach(orgId => {
							// 2.查询org下的签收人
							let finUserInfoSql = "select * from busi_user where org_id = '" + orgId + "'";
							this.db.execSQL(finUserInfoSql).then(result => {
								let userId = result[0].id
								if(userId){
									// 3.插入数据
									let nowDate = this.getNowFormatDate();
									var sql = `insert into receive_record ('file_id','busi_org_id','busi_user_id','send_code','is_send'
										,'is_archive','is_repel', 'remark','user_id','create_time') values ( 
											'${this.dataForm.file_id}','${orgId}','${userId}','${this.dataForm.send_code}','1','0','0'
											,'${this.dataForm.remark}','${localStorage.getItem("user_id")}','${nowDate}');`
									this.db.insertOne(sql).then(result => {
										if (result){
											this.visible = false
										}else {
											this.$message.error('操作失败，请重试或联系管理员！')
										}
									});
								}else {
									this.$message.error('操作失败，机构' + orgId + '不存在机要员！');
								}
								this.$message({
									message: '操作成功',
									type: 'success',
									duration: 1000,
									onClose: () => {
										this.visible = false
										this.$emit('refreshDataList')
									}
								})
							});
						})
					}
				})
			},
			filterNode(value, data) {
				if (!value) return true;
				return data.name.indexOf(value) !== -1;
			},
			// 菜单树选中
			orgListTreeCurrentChangeHandle () {
				let res = this.$refs.orgListTree.getCheckedNodes(true, true);
				let arrLabel = [];
				this.checkOrgIdList = []
				res.forEach(item => {
					if (item.id != null) {
						arrLabel.push(item.name);	
						this.checkOrgIdList.push(item.id);
					}
				});
				this.dataForm.orgRecord = arrLabel.toString();
			},
			// 菜单树设置当前选中节点
			orgListTreeSetCurrentNode () {
				this.$refs.orgListTree.setCurrentKey(this.dataForm.parent_id)
				this.dataForm.orgRecord = (this.$refs.orgListTree.getCurrentNode() || {})['name']
			},
		}
	}
</script>
