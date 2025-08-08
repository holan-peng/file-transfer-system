<template>
	<el-dialog
		:title="!dataForm.id ? '新增' : '修改'"
		:close-on-click-modal="false"
		:visible.sync="visible">
		<el-form
			:model="dataForm"
			:rules="dataRule"
			ref="dataForm"
			@keyup.enter.native="dataFormSubmit()"
			label-width="100px">
			<el-form-item label="收报类型" prop="type">
				<el-select v-model="dataForm.type" placeholder="请选择收报类型" clearable>
					<el-option
						v-for="item in typeOptions"
						:key="item.value"
						:label="item.label"
						:value="item.value"
					></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="来电单位" prop="receive_org">
				<el-input v-model="dataForm.receive_org" placeholder="请填写来电单位"></el-input>
			</el-form-item>
			<!-- <el-form-item label="来文日期" prop="receive_date">
				 <el-date-picker
					v-model="dataForm.receive_date"
					type="datetime"
					value-format="yyyy-MM-dd HH:mm:ss"
					placeholder="请选择来文日期">
				</el-date-picker>
			</el-form-item> -->
			<el-form-item label="标题(内容摘要)" prop="title">
				<el-input v-model="dataForm.title" placeholder="请填写标题(内容摘要)" type="textarea" maxlength="100" show-word-limit :disabled="dataForm.id > 0"></el-input>
			</el-form-item>
			<el-form-item label="等级" prop="level">
				<el-select v-model="dataForm.level" placeholder="请选择等级" clearable>
					<el-option
						v-for="item in levelOptions"
						:key="item.value"
						:label="item.label"
						:value="item.value"
					></el-option>
				</el-select>
			</el-form-item>
			<el-form-item label="密级" prop="security_level">
				<el-select v-model="dataForm.security_level" placeholder="请选择密级" clearable>
					<el-option
						v-for="item in securityLevelOptions"
						:key="item.value"
						:label="item.label"
						:value="item.value"
					></el-option>
				</el-select>
			</el-form-item>
            <el-form-item label="页数" prop="page_num">
				<el-input-number v-model="dataForm.page_num" :step="1" :min="1" step-strictly placeholder="请填写页数"></el-input-number>
			</el-form-item>
			<el-form-item label="原电编号" prop="original_code">
				<el-input v-model="dataForm.original_code" placeholder="请填写原电编号"></el-input>
			</el-form-item>
            <el-form-item label="发方编号" prop="code">
				<el-input v-model="dataForm.code" placeholder="请填写发方编号"></el-input>
			</el-form-item>
			<el-form-item label="收文单位" prop="orgRecord">
				<el-input
					placeholder="输入关键字进行过滤"
					v-model="filterText">
				</el-input>
				<el-popover
				ref="orgListPopover"
				placement="bottom-start"
				trigger="click">
				<el-tree
					:data="orgList"
					:props="orgListTreeProps"
					node-key="id"
					ref="orgListTree"
					@check-change="orgListTreeCurrentChangeHandle"
					:default-expand-all="true"
					:highlight-current="true"
					:expand-on-click-node="false"
					show-checkbox>
				</el-tree>
				</el-popover>
				<el-input v-model="dataForm.orgRecord" v-popover:orgListPopover :readonly="true" placeholder="请选择收文单位" class="org-list__input" :disabled="dataForm.id > 0"></el-input>
			</el-form-item>
		</el-form>
		<span slot="footer" class="dialog-footer">
			<el-button @click="visible = false">取消</el-button>
			<el-button type="primary" @click="dataFormSubmit()">确定</el-button>
		</span>
	</el-dialog>
</template>

<script>
	import {treeDataTranslate} from '../../../utils/utils'
	export default {
		data () {
			return {
				checkOrgIdList: [],
				filterText: '',
				visible: false,
				dataForm: {
					id: 0,
					type: '',
					receive_date: '',
					receive_org: '',
					level: '',
					security_level: '',
					original_code: '',
					code: '',
					title: '',
					page_num: '',
					remark: '',
					orgRecord: '',
				},
				dataRule: {
					type: [
						{ required: true, message: '收报类型不能为空', trigger: 'blur' },
					],
					// receive_date: [
					// 	{ required: true, message: '来文日期不能为空', trigger: 'blur' },
					// ],
					receive_org: [
						{ required: true, message: '来电单位不能为空', trigger: 'blur' },
					],
					level: [
						{ required: true, message: '等级不能为空', trigger: 'blur' },
					],
					original_code: [
						{ required: true, message: '原电编号不能为空', trigger: 'blur' },
					],
					code: [
						{ required: true, message: '编码不能为空', trigger: 'blur' },
					],
					title: [
						{ required: true, message: '标题(内容摘要)不能为空', trigger: 'blur' },
					],
					orgRecord: [
						{ required: false, message: '收文单位不能为空', trigger: 'change' }
					],
				},
				orgList: [],
				orgListTreeProps: {
					label: 'name',
					children: 'children'
				},
				typeOptions: [{
						value: 1,
						label: "和机明收",
					},{
						value: 2,
						label: "和机密收",
					},{
						value: 3,
						label: "和党政收",
					},{
						value: 4,
						label: "和材料收",
					}, {
						value: '-1',
						label: "和机明发",
					},{
						value: '-2',
						label: "和机密发",
					},{
						value: '-3',
						label: "和党政发",
					},{
						value: '-4',
						label: "和材料发",
					},   
				],
				levelOptions:  [{   
						value: 1,
						label: "特提",
					},{
						value: 2,
						label: "特急",
					},{
						value: 3,
						label: "加急",
					},{
						value: 4,
						label: "平急",
					},  
				],
				securityLevelOptions:  [{  
						value: 1,
						label: "绝密",
					},{
						value: 2,
						label: "机密",
					},{
						value: 3,
						label: "秘密",
					},  {
						value: 4,
						label: "明电",
					}
				],
			}
		},
		watch: {
		filterText(val) {
			this.$refs.orgListTree.filter(val);
		}
		},
		methods: {
			init (id) {
				this.dataForm.id = id || 0
				this.visible = true
				this.$nextTick(() => {
					this.$refs['dataForm'].resetFields()
					if (this.dataForm.id) {
						var sql = "select * from busi_org " + " where id = '" + this.dataForm.id + "'" ;
						this.db.execSQL(sql).then(data => {
							if (data){
								data = data[0]
								this.dataForm.name = data.name
								this.dataForm.code = data.code
								this.dataForm.landline = data.landline
								this.dataForm.head = data.head
								this.dataForm.head_phone = data.head_phone
								this.dataForm.address = data.address
								this.dataForm.is_enable = data.is_enable
								this.dataForm.order_num = data.order_num
								this.dataForm.parent_id = data.parent_id
							}
						});
					}
				});
				var sql = "select * from busi_org ";
				this.db.execSQL(sql).then(data => {
					if (data){
						this.orgList = treeDataTranslate(data)
					}
				});
			},
			// 表单提交
			dataFormSubmit () {
				this.$refs['dataForm'].validate((valid) => {
					if (valid) {
						let nowDate = this.getNowFormatDate();
						var sql = "insert into receive_file ('type','receive_org','level','security_level','original_code','code','title','page_num','remark','user_id','create_time') values ( " + 
							"'" + this.dataForm.type + "'," +
							"'" + this.dataForm.receive_org + "'," +
							"'" + this.dataForm.level + "'," +
							"'" + this.dataForm.security_level + "'," +
							"'" + this.dataForm.original_code + "'," +
							"'" + this.dataForm.code + "'," +
							"'" + this.dataForm.title + "'," +
							"'" + this.dataForm.page_num + "'," +
							"'" + this.dataForm.remark + "'," +
							"'" + localStorage.getItem("user_id") + "'," +
							"'" + nowDate + "'" + ")";
						this.db.execSQL(sql).then(result => {
							if (result){
								this.$message({
									message: '操作成功',
									type: 'success',
									duration: 1000,
									onClose: () => {
										this.visible = false
										this.$emit('refreshDataList')
									}
								})
							}else {
								this.$message.error('操作失败，请重试或联系管理员！')
							}
						});
					}
				})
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
