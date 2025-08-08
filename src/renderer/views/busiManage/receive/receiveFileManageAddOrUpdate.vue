<template>
	<div>
		<el-dialog :title="!dataForm.id ? '新增' : '修改'" :close-on-click-modal="false" :visible.sync="visible">
			<el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()"
				label-width="140px">

				<el-row :gutter="21">
					<el-col>
						<el-form-item label="收报类型" prop="type" v-show="dataForm.type !== ''" placeholder="请选择收文类型">
							<el-select v-model="dataForm.type" disabled clearable>
								<el-option v-for="item in typeOptions" :key="item.value" :label="item.label"
									:value="item.value"></el-option>
							</el-select>
						</el-form-item>
						<el-form-item label="收报类型" prop="type" v-show="dataForm.type == ''">
							<el-select v-model="dataForm.type">
								<el-option v-for="item in typeOptions" :key="item.value" :label="item.label"
									:value="item.value"></el-option>
							</el-select>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="20">
					<el-col :span="24">
						<el-form-item :label="typeName + '编号'" prop="unicode">
							<el-input v-model="dataForm.unicode" placeholder="请填写编号"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="20">
					<el-col>
						<el-form-item label="标题(内容摘要)" prop="title">
							<el-input v-model="dataForm.title" placeholder="请填写标题(内容摘要)" type="textarea" maxlength="100"
								show-word-limit></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="20">
					<el-col :span="24">
						<el-form-item label="来电单位" prop="receive_org">
							<el-input v-model="dataForm.receive_org" placeholder="请填写来电单位"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="20">
					<el-col :span="12">
						<el-form-item label="等级" prop="level">
							<el-select v-model="dataForm.level" placeholder="请选择等级" clearable>
								<el-option v-for="item in levelOptions" :key="item.value" :label="item.label"
									:value="item.value"></el-option>
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span="12" v-show="insertTypeCode != '1' && insertTypeCode != '-1'">
						<el-form-item label="密级" prop="security_level"
							:required="insertTypeCode != '1' && insertTypeCode != '-1'" :show-message='false'>
							<el-select v-model="dataForm.security_level" placeholder="请选择密级" clearable>
								<el-option v-for="item in securityLevelOptions" :key="item.value" :label="item.label"
									:value="item.value"></el-option>
							</el-select>
						</el-form-item>
					</el-col>
				</el-row>



				<el-row :gutter="20">
					<el-col :span="12">
						<el-form-item label="原电编号" prop="original_code"
							:required="insertTypeCode == '4' || insertTypeCode == '-4' ? false : true"
							:show-message='false'>
							<el-input v-model="dataForm.original_code" placeholder="请填写原电编号"></el-input>
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item label="发方编号" prop="code"
							:required="insertTypeCode == '4' || insertTypeCode == '-4' ? false : true"
							:show-message='false'>
							<el-input v-model="dataForm.code" placeholder="请填写发方编号"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="20">
					<el-col :span="20">
						<el-form-item label="收文单位" disabled prop="orgRecordName">
							<el-input v-model="dataForm.orgRecordName" disabled>
								<el-button slot="append" icon="el-icon-search" @click="showOrgList()" />
								<el-button slot="append" icon="el-icon-delete" :disabled="dataForm.id > 0"
									@click="clearSelectOrgList()" />
							</el-input>
						</el-form-item>
						<!-- <el-form-item prop="orgRecord" v-show="false"></el-form-item> -->
					</el-col>
				</el-row>
				<el-row :gutter="20">
					<el-col :span="12">
						<el-form-item label="页数" prop="page_num">
							<el-input-number v-model="dataForm.page_num" :step="1" :min="1" step-strictly
								placeholder="请填写页数"></el-input-number>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="24">
					<el-col :span="12">
						<el-form-item label="是否包含附件" prop="is_enclosure">
							<el-select v-model="dataForm.is_enclosure" placeholder="请选择是否包含附件" clearable>
								<el-option v-for="item in yes_no" :key="item.value" :label="item.label"
									:value="item.value"></el-option>
							</el-select>
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item label="附件编号" prop="enclosure_code">
							<el-input v-model="dataForm.enclosure_code" placeholder="请填写附件编号"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="24">
					<el-col :span="24">
						<el-form-item label="附件形式" prop="enclosure_type">
							<el-input v-model="dataForm.enclosure_type" placeholder="请填写附件形式"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="20">
					<el-col>
						<el-form-item label="备注" prop="remark">
							<el-input v-model="dataForm.remark" placeholder="请填写备注" type="textarea" :rows="3">
							</el-input>
						</el-form-item>
					</el-col>
				</el-row>
			</el-form>
			<span slot="footer" class="dialog-footer">
				<el-button @click="visible = false">取消</el-button>
				<el-button type="primary" @click="dataFormSubmit()" v-if="btnShow">确定</el-button>
			</span>
		</el-dialog>
		<chooseBusiUser v-if="chooseBusiUserShow" ref="chooseBusiUser" @chooseBusiUserCallback="chooseBusiUserCallback">
		</chooseBusiUser>
		<orgDialog ref="orgDialog" :orgDialogShow="orgDialogShow" @backOrgResult="backOrgResult"
			:defaultOrgIds="checkOrgIdList" @changeOrgDialogShow="changeOrgDialogShow" />
	</div>
</template>

<script>
import { treeDataTranslate } from '../../../utils/utils'
import chooseBusiUser from './chooseBusiUser'
import orgDialog from './orgDialog'
export default {
	components: {
		chooseBusiUser,
		orgDialog
	},
	data() {
		return {
			orgDialogShow: false,
			btnShow: true,
			chooseBusiUserShow: false,
			unicode: '',
			simpSpell: '',
			insertTypeCode: 1,
			checkOrgIdList: [],
			checkOrgNameList: [],
			filterText: '',
			visible: false,
			typeName: '',
			dataForm: {
				id: 0,
				type: '',
				unicode: '',
				// receive_date: '',
				receive_org: '',
				level: '',
				security_level: '',
				flow_code: '',
				original_code: '',
				code: '',
				title: '',
				page_num: '',
				remark: '',
				orgRecord: '',
				orgRecordName: '',
				is_enclosure: '',
				enclosure_code: '',
				enclosure_type: '',
				orgList: '',
				orgNams: '',
			},
			loading: true,
			dataRule: {
				type: [
					{ required: true, message: '收报类型不能为空', trigger: 'blur' },
				],
				receive_org: [
					{ required: true, message: '来电单位不能为空', trigger: 'blur' },
				],
				level: [
					{ required: true, message: '等级不能为空', trigger: 'blur' },
				],
				original_code: [
					{ trigger: 'blur' },
				],
				flow_code: [
					{ required: true, message: '编号不能为空', trigger: 'blur' },
				],
				code: [
					{ message: '编码不能为空', trigger: 'blur' },
				],
				title: [
					{ required: true, message: '标题(内容摘要)不能为空', trigger: 'blur' },
				],
				orgRecordName: [
					{ required: true, message: '收文单位不能为空', trigger: 'change' }
				],
				is_enclosure: [
					{ trigger: 'blur' },
				],
				enclosure_code: [
					{ trigger: 'blur' },
				],
				enclosure_type: [
					{ trigger: 'blur' },
				],
			},
			orgList: [],
			yes_no: [
				{
					value: '1',
					label: "是",
				}, {
					value: '0',
					label: "否",
				}
			],
			orgListTreeProps: {
				label: 'name',
				children: 'children'
			},
			typeOptions: [{
				value: '1',
				label: "和机明收",
			}, {
				value: '2',
				label: "和机密收",
			}, {
				value: '3',
				label: "和党政收",
			}, {
				value: '4',
				label: "和材料收",
			}, {
				value: '-1',
				label: "和机明发",
			}, {
				value: '-2',
				label: "和机密发",
			}, {
				value: '-3',
				label: "和党政发",
			}, {
				value: '-4',
				label: "和材料发",
			},
			],
			levelOptions: [{
				value: '1',
				label: "特提",
			}, {
				value: '2',
				label: "特急",
			}, {
				value: '3',
				label: "加急",
			}, {
				value: '4',
				label: "平急",
			},
			],
			securityLevelOptions: [{
				value: '1',
				label: "绝密",
			}, {
				value: '2',
				label: "机密",
			}, {
				value: '3',
				label: "秘密",
			}, {
				value: '4',
				label: "明电",
			}, {
				value: 5,
				label: "内部",
			},
			],
		}
	},
	watch: {
		filterText(val) {
			this.$refs.orgListTree.filter(val);
		}
	},
	methods: {
		onChooseBusiUserShow() {
			this.chooseBusiUserShow = true
			this.$nextTick(() => {
				this.$refs.chooseBusiUser.init()
			})
		},
		chooseBusiUserCallback(busiInfo) {
			this.chooseBusiUserShow = false
			this.dataForm.orgRecordName = busiInfo.inputValues
			this.dataForm.orgRecord = busiInfo.values
			this.checkOrgIdList = busiInfo.values
		},
		init(id, type) {
			this.dataForm.orgRecordName = ''
			this.checkOrgNameList = []
			this.checkOrgIdList = []
			this.dataForm.id = id || 0
			this.insertTypeCode = type
			this.dataForm.type = type
			switch (type) {
				case '1':
					this.typeName = "和机明收"
					this.simpSpell = '和机明收'
					break;
				case '2':
					this.typeName = "和机密收"
					this.simpSpell = '和机密收'
					break;
				case '3':
					this.typeName = "和党政收"
					this.simpSpell = '和党政收'
					break;
				case '4':
					this.typeName = "和材料收"
					this.simpSpell = '和材料收'
					break;
				case '-1':
					this.typeName = "和机明发"
					this.simpSpell = '和机明发'
					break;
				case '-2':
					this.typeName = "和机密发"
					this.simpSpell = '和机密发'
					break;
				case '-3':
					this.typeName = "和党政发"
					this.simpSpell = '和党政发'
					break;
				case '-4':
					this.typeName = "和材料发"
					this.simpSpell = '和材料发'
					break;
				default:
					break;
			}
			if (!id) {
				this.db.getUnicode(this.simpSpell + '(' + this.$moment().format('YYYY') + ')').then(data => {
					this.dataForm.unicode = data
				})
			}
			this.visible = true
			this.$nextTick(() => {
				this.$refs['dataForm'].resetFields()
				if (this.dataForm.id) {
					var sql = `SELECT t1.*,t2.name FROM receive_file t1 LEFT JOIN sys_user t2 on t1.user_id = t2.id WHERE t1.id = '${this.dataForm.id}'`
					this.db.execSQL(sql).then(data => {
						if (data) {
							this.dataForm = data[0]
							this.btnShow = this.dataForm.id > 0 && this.dataForm.user_id == localStorage.getItem("user_id")
						}
					});
					var sql2 = `SELECT
						busi_org_id ,busi_org.name
					FROM
						receive_record 
						left join busi_org on receive_record.busi_org_id = busi_org.id
					WHERE
						file_id = '${this.dataForm.id}'`
					this.db.execSQL(sql2).then(data => {
						if (data) {
							data.forEach(element => {
								this.checkOrgIdList.push(element.busi_org_id)
								this.checkOrgNameList.push(element.name)
							});
							this.dataForm.orgRecordName = this.checkOrgNameList.join(',')
						}
					});
				}
			});

			if (this.dataForm.id > 0) {
				var sql = `SELECT busi_org_id FROM receive_record WHERE file_id = '${id}'`;
				this.db.execSQL(sql).then(isSelect => {
					if (isSelect) {
						var orgSql = `select * from busi_org where is_enable = '1'`;
						this.db.execSQL(orgSql).then(data => {
							isSelect.forEach(t1 => {
								data.forEach(t2 => {
									if (t1.busi_org_id == t2.id) {
										t2.disabled = true
									}
								})
							})
							if (data) {
								this.orgList = treeDataTranslate(data)
							}
						});
					}
				});
			} else {
				var sql = "select * from busi_org  where is_enable = '1'";
				this.db.execSQL(sql).then(data => {
					if (data) {
						this.orgList = treeDataTranslate(data)
					}
				});
			}
		},
		// 表单提交
		dataFormSubmit() {
			this.$refs['dataForm'].validate((valid) => {
				if (valid) {
					if (this.dataForm.code) {
						var sql = `select * from receive_file  where code = '${this.dataForm.code}'`
						this.db.execSQL(sql).then(data => {
							console.log(data);
							// if (data.length > 0) {
							if (false) {
								this.$message({ message: `发方编号已存在，新增失败！`, type: 'error', duration: 1000 })
								return false
							} else {
								let nowDate = this.getNowFormatDate();
								this.db.getUnicode(this.simpSpell + '(' + this.$moment().format('YYYY') + ')').then(data => {
									var sql = ''
									if (this.dataForm.id != '' && this.dataForm.id) {
										// 更新操作
										sql = `update receive_file set 'receive_org' = '${this.dataForm.receive_org}',
											'level' = '${this.dataForm.level}',
											'original_code' = '${this.dataForm.original_code}',
											'code' = '${this.dataForm.code}',
											'title' = '${this.dataForm.title}',
											'page_num' = '${this.dataForm.page_num}',
											'remark' = '${this.dataForm.remark}',
											'is_enclosure' = '${this.dataForm.is_enclosure}',
											'enclosure_code' = '${this.dataForm.enclosure_code}',
											'enclosure_type' = '${this.dataForm.enclosure_type}',
											'flow_code' = '${this.dataForm.flow_code}'
									where id = '${this.dataForm.id}';`
									} else {
										if (this.insertTypeCode == '1' || this.insertTypeCode == '-1') {
											this.dataForm.security_level = ''
										}
										// 新增操作
										sql = `insert into receive_file ('unicode', 'type','receive_org','level','security_level',
											'original_code','code','title','page_num','remark',
											'user_id','create_time','is_enclosure','enclosure_code','enclosure_type','flow_code','is_activate') 
											values ( 
									'${this.dataForm.unicode}','${this.insertTypeCode}','${this.dataForm.receive_org}','${this.dataForm.level}'
									,'${this.dataForm.security_level}','${this.dataForm.original_code}','${this.dataForm.code}','${this.dataForm.title}'
									,'${this.dataForm.page_num}','${this.dataForm.remark}','${localStorage.getItem("user_id")}','${nowDate}',
									'${this.dataForm.is_enclosure}','${this.dataForm.enclosure_code}','${this.dataForm.enclosure_type}','${this.dataForm.flow_code}','0');`
									}
									// console.log(sql);
									this.db.insertOne(sql).then(result => {
										if (result) {
											if (this.checkOrgIdList.length <= 0) {
												this.$message({
													message: '操作成功',
													type: 'success',
													duration: 500,
													onClose: () => {
														this.visible = false
														this.$emit('refreshDataList')
													}
												})
											} else {
												this.db.findReceiveMaxFileId().then(fileId => {
													if (this.dataForm.id != '' && this.dataForm.id) {
														fileId = this.dataForm.id
													}
													// 1.遍历orgList
													for (let i = 0; i < this.checkOrgIdList.length; i++) {
														const orgId = this.checkOrgIdList[i];
														// 2.查询org下的签收人
														let finUserInfoSql = "select * from busi_user where is_enable = '1' and org_id = '" + orgId + "'";
														this.db.execSQL(finUserInfoSql).then(result => {
															let userId = result[0] ? result[0].id : ''
															if (userId == '' && (this.insertTypeCode == '2' || this.insertTypeCode == '-2')) {
																// 和机密发 和机密收在没有人的情况下不可以录入
																this.$message({
																	message: `无操作员，和机密收/密发数据下发失败`,
																	type: 'error',
																	duration: 500
																})
															} else {
																let isExist = `select count(*) as cc from receive_record where file_id = '${fileId}' and busi_org_id = '${orgId}'`;
																this.db.execSQL(isExist).then(result => {
																	if (result[0].cc <= 0) {
																		// 3.插入数据
																		var sql = "insert into receive_record ('file_id','busi_org_id','busi_user_id','send_code','is_send','is_archive','is_repel', 'remark','user_id','create_time') values ( " +
																			"'" + fileId + "'," +
																			"'" + orgId + "'," +
																			"'" + userId + "'," +
																			"'" + this.dataForm.original_code + "'," +
																			"'" + 0 + "'," + // 是否办理
																			"'" + 0 + "'," + // 是否存档
																			"'" + 0 + "'," + // 是否清退
																			"'" + this.dataForm.remark + "'," +
																			"'" + localStorage.getItem("user_id") + "'," +
																			"'" + nowDate + "'" + ")";
																		this.db.insertOne(sql).then(result => {
																			if (result && (this.checkOrgIdList.length - 1) == i) {

																			} else if (!result) {
																				this.$message.error('操作失败，请重试或联系管理员！')
																			}
																		});
																	}
																})
															}
														});
													}
													this.$message({
														message: '操作成功',
														type: 'success',
														duration: 500,
														onClose: () => {
															this.visible = false
															this.$emit('refreshDataList')
														}
													})
												})
											}


										} else {
											this.$message.error('操作失败，请重试或联系管理员！')
										}
									});
								})

							}
						});
					} else {
						let nowDate = this.getNowFormatDate();
						this.db.getUnicode(this.simpSpell + '(' + this.$moment().format('YYYY') + ')').then(data => {
							var sql = ''
							if (this.dataForm.id != '' && this.dataForm.id) {
								// 更新操作
								sql = `update receive_file set 'receive_org' = '${this.dataForm.receive_org}',
											'level' = '${this.dataForm.level}',
											'original_code' = '${this.dataForm.original_code}',
											'code' = '${this.dataForm.code}',
											'title' = '${this.dataForm.title}',
											'page_num' = '${this.dataForm.page_num}',
											'remark' = '${this.dataForm.remark}',
											'is_enclosure' = '${this.dataForm.is_enclosure}',
											'enclosure_code' = '${this.dataForm.enclosure_code}',
											'enclosure_type' = '${this.dataForm.enclosure_type}',
											'flow_code' = '${this.dataForm.flow_code}'
									where id = '${this.dataForm.id}';`
							} else {
								if (this.insertTypeCode == '1' || this.insertTypeCode == '-1') {
									this.dataForm.security_level = ''
								}
								// 新增操作
								sql = `insert into receive_file ('unicode', 'type','receive_org','level','security_level',
											'original_code','code','title','page_num','remark',
											'user_id','create_time','is_enclosure','enclosure_code','enclosure_type','flow_code','is_activate') 
											values ( 
									'${this.dataForm.unicode}','${this.insertTypeCode}','${this.dataForm.receive_org}','${this.dataForm.level}'
									,'${this.dataForm.security_level}','${this.dataForm.original_code}','${this.dataForm.code}','${this.dataForm.title}'
									,'${this.dataForm.page_num}','${this.dataForm.remark}','${localStorage.getItem("user_id")}','${nowDate}',
									'${this.dataForm.is_enclosure}','${this.dataForm.enclosure_code}','${this.dataForm.enclosure_type}','${this.dataForm.flow_code}','0');`
							}
							// console.log(sql);
							this.db.insertOne(sql).then(result => {
								if (result) {
									if (this.checkOrgIdList.length <= 0) {
										this.$message({
											message: '操作成功',
											type: 'success',
											duration: 500,
											onClose: () => {
												this.visible = false
												this.$emit('refreshDataList')
											}
										})
									} else {
										this.db.findReceiveMaxFileId().then(fileId => {
											if (this.dataForm.id != '' && this.dataForm.id) {
												fileId = this.dataForm.id
											}
											// 1.遍历orgList
											for (let i = 0; i < this.checkOrgIdList.length; i++) {
												const orgId = this.checkOrgIdList[i];
												// 2.查询org下的签收人
												let finUserInfoSql = "select * from busi_user where is_enable = '1' and org_id = '" + orgId + "'";
												this.db.execSQL(finUserInfoSql).then(result => {
													let userId = result[0] ? result[0].id : ''
													if (userId == '' && (this.insertTypeCode == '2' || this.insertTypeCode == '-2')) {
														// 和机密发 和机密收在没有人的情况下不可以录入
														this.$message({
															message: `无操作员，和机密收/密发数据下发失败`,
															type: 'error',
															duration: 500
														})
													} else {
														let isExist = `select count(*) as cc from receive_record where file_id = '${fileId}' and busi_org_id = '${orgId}'`;
														this.db.execSQL(isExist).then(result => {
															if (result[0].cc <= 0) {
																// 3.插入数据
																var sql = "insert into receive_record ('file_id','busi_org_id','busi_user_id','send_code','is_send','is_archive','is_repel', 'remark','user_id','create_time') values ( " +
																	"'" + fileId + "'," +
																	"'" + orgId + "'," +
																	"'" + userId + "'," +
																	"'" + this.dataForm.original_code + "'," +
																	"'" + 0 + "'," + // 是否办理
																	"'" + 0 + "'," + // 是否存档
																	"'" + 0 + "'," + // 是否清退
																	"'" + this.dataForm.remark + "'," +
																	"'" + localStorage.getItem("user_id") + "'," +
																	"'" + nowDate + "'" + ")";
																this.db.insertOne(sql).then(result => {
																	if (result && (this.checkOrgIdList.length - 1) == i) {

																	} else if (!result) {
																		this.$message.error('操作失败，请重试或联系管理员！')
																	}
																});
															}
														})
													}
												});
											}
											this.$message({
												message: '操作成功',
												type: 'success',
												duration: 500,
												onClose: () => {
													this.visible = false
													this.$emit('refreshDataList')
												}
											})
										})
									}


								} else {
									this.$message.error('操作失败，请重试或联系管理员！')
								}
							});
						})
					}

				}
			})
		},
		// 打开机构选择POP框
		showOrgList() {
			this.orgDialogShow = true
			this.$refs.orgDialog.init(this.checkOrgIdList, this.dataForm.id > 0)
		},
		// 清除
		clearSelectOrgList() {
			this.dataForm.orgRecordName = ''
			this.checkOrgIdList = []
		},
		changeOrgDialogShow(orgDialogShow) {
			this.orgDialogShow = orgDialogShow
		},
		backOrgResult(orgIds, orgNames) {
			this.dataForm.orgRecordName = orgNames.join(',')
			this.checkOrgIdList = orgIds
		},
	}
}
</script>
<style scoped>
.el-select,
.el-date-editor {
	width: 100%
}
</style>