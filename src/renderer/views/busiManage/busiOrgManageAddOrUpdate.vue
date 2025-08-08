<template>
	<el-dialog :title="!dataForm.id ? '新增机构' : '修改机构'" :close-on-click-modal="false" :visible.sync="visible">
		<el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()"
			label-width="120px">
			<el-row :gutter="24">
				<el-col :span="12">
					<el-form-item label="上级机构" prop="parentName">
						<el-popover ref="orgListPopover" placement="bottom-start" trigger="click">
							<el-tree :data="orgList" :props="orgListTreeProps" node-key="id" ref="orgListTree"
								@current-change="orgListTreeCurrentChangeHandle" :default-expand-all="false"
								:highlight-current="true" :expand-on-click-node="false">
							</el-tree>
						</el-popover>
						<el-input v-model="dataForm.parentName" v-popover:orgListPopover :readonly="true"
							placeholder="上级机构为空，则属于一级机构" class="org-list__input" :disabled="dataForm.id > 0"></el-input>
						<!-- <span style="color:red;font-size:12px;">* 不选择上级机构，则属于一级机构</span> -->
					</el-form-item>
					<el-form-item label="机构名称" prop="name">
						<el-input v-model="dataForm.name" placeholder="请填写机构名称"></el-input>
					</el-form-item>
					<el-form-item label="机构编码" prop="code">
						<el-input v-model="dataForm.code" placeholder="请填写机构编码"></el-input>
					</el-form-item>
					<el-form-item label="机构地址" prop="address">
						<el-input type="textarea" :rows="2" v-model="dataForm.address" placeholder="请填写机构地址"></el-input>
					</el-form-item>
					<el-form-item label="座机号码" prop="landline">
						<el-input v-model="dataForm.landline" placeholder="请填写座机号码"></el-input>
					</el-form-item>
				</el-col>
				<el-col :span="12">
					<el-form-item label="负责人" prop="head">
						<el-input v-model="dataForm.head" placeholder="请填写负责人"></el-input>
					</el-form-item>
					<el-form-item label="负责人手机号" prop="head_phone">
						<el-input v-model="dataForm.head_phone" placeholder="请填写负责人手机号"></el-input>
					</el-form-item>
					<el-form-item label="排序号" prop="order_num">
						<el-input-number v-model="dataForm.order_num" controls-position="right" :min="0" label="排序号">
						</el-input-number>
					</el-form-item>
					<el-form-item label="机构类型" prop="org_type">
						<el-cascader v-model="dataForm.org_type" :options="options">
						</el-cascader>
					</el-form-item>
				</el-col>
			</el-row>
		</el-form>
		<span slot="footer" class="dialog-footer">
			<el-button @click="visible = false">取消</el-button>
			<el-button type="primary" @click="dataFormSubmit()">确定</el-button>
		</span>
	</el-dialog>
</template>

<script>
import { treeDataTranslate } from '../../utils/utils'
export default {
	data() {
		const checkPhoneNum = (rule, value, callback) => {
			let pattern = /^0\d{2,3}-?\d{7,8}$/;
			if (value !== '') {
				if (!pattern.test(value)) {
					callback(new Error('请输入正确的电话号码,其中座机号以“-”分隔！'))
				}else {
					callback()
				}
			} else {
				callback()
			}
		}
		const checkPhone = (rule, value, callback) => {
			let pattern = /^1[0-9][0-9]{9}$/; 
			if (value !== '') {
				if (!pattern.test(value)) {
					callback(new Error('请输入有效的号码！'))
				}else {
					callback()
				}
			} else {
				callback()
			}
		}
		return {
		visible: false,
		dataForm: {
			id: 0,
			name: '',
			code: '',
			landline: '',
			head: '',
			head_phone: '',
			address: '',
			is_enable: '1',
			parentName: '',
			parent_id: '',
			order_num: 0,
			org_type: ''
		},
		options: [{
			value: '1',
			label: '纵向单位',
			children: [{
				value: '2',
				label: '自治区'
			}, {
				value: '3',
				label: '地州市'
			}, {
				value: '4',
				label: '县市区'
			}]
		}, {
			value: '5',
			label: '横向单位',
			children: [
				{
					value: '6',
					label: '地直单位'
				}, {
					value: '7',
					label: '驻和单位'
				}]
		}, {
			value: '8',
			label: '其他单位',
			children: [
				{
					value: '9',
					label: '手动录入'
				}]
		},
		],
		dataRule: {
			name: [
				{ required: true, message: '机构名称不能为空', trigger: 'blur' },
			],
			order_num: [
				{ required: true, message: '机构排序不能为空', trigger: 'blur' },
			],
			parentName: [
				{ required: false, message: '上级机构为空，则属于一级机构', trigger: 'change' }
			],
			org_type: [
				{ required: true, message: '机构类型不能为空', trigger: 'change' }
			],
			landline: [
				{ required: false, message: '座机不能为空', trigger: 'blur' }, {validator: checkPhoneNum, trigger: 'blur'}
			],
			head_phone: [
				{ required: false, message: '手机号不能为空', trigger: 'blur' }, {validator: checkPhone, trigger: 'blur'}
			],
		},
		orgList: [],
		orgListTreeProps: {
			label: 'name',
			children: 'children'
		}
	}
},
methods: {
	init(id) {
		this.dataForm.id = id || 0
		this.visible = true
		this.$nextTick(() => {
			this.$refs['dataForm'].resetFields()
			if (this.dataForm.id) {
				var sql = `SELECT
						t1.*,t2.name as parentName 
					FROM
						busi_org t1
						LEFT JOIN busi_org t2 on t1.parent_id = t2.id
					WHERE
						t1.id = '${this.dataForm.id}'`;
				this.db.execSQL(sql).then(data => {
					if (data) {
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
						this.dataForm.parentName = data.parentName
						this.dataForm.org_type = data.org_type.split(',')
					}
				});
			}else {
				// 新增机构初始化排序号
				var sql = `SELECT count(*) as sum FROM busi_org where parent_id = '' or parent_id is null`;
				this.db.execSQL(sql).then(data => {
					if (data) {
						this.dataForm.order_num = data[0].sum + 1
					}
				});
			}
		});
		var sql = `select * from busi_org`;
		this.db.execSQL(sql).then(data => {
			if (data) {
				this.orgList = treeDataTranslate(data)
			}
		});
	},
	// 表单提交
	dataFormSubmit() {
		this.$refs['dataForm'].validate((valid) => {
			if (valid) {
				var sql = ""
				if (this.dataForm.id) {
					// 校验排序是否存在，如果存在则不允许插入
					var checkSql = `select * from busi_org 
								where parent_id = '${this.dataForm.parent_id}' 
								and order_num = '${this.dataForm.order_num}' 
								and id !='${this.dataForm.id}'`
					this.db.execSQL(checkSql).then(result => {
						if (result.length > 0) {
							this.$message.error('机构序号已存在，请重新输入！')
							return
						} else {
							sql = `update busi_org set name = '${this.dataForm.name}',code = '${this.dataForm.code}'
										,landline = '${this.dataForm.landline}'
										,head ='${this.dataForm.head}'
										,head_phone ='${this.dataForm.head_phone}'
										,address ='${this.dataForm.address}'
										,order_num ='${this.dataForm.order_num}'
										,parent_id ='${this.dataForm.parent_id}'
										,is_enable ='${this.dataForm.is_enable}' 
										,org_type ='${this.dataForm.org_type}' where id ='${this.dataForm.id}'`;
							// console.log(sql)
							this.db.updateSql(sql).then(result => {
								if (result) {
									this.$message({
										message: '操作成功',
										type: 'success',
										duration: 1000,
										onClose: () => {
											this.visible = false
											this.$emit('refreshDataList')
										}
									})
								} else {
									this.$message.error('操作失败，请重试或联系管理员！')
								}
							});
						}
					})
				} else {
					// 校验排序是否存在，如果存在则不允许插入
					var checkSql = `select * from busi_org 
								where parent_id = '${this.dataForm.parent_id}' 
								and order_num = '${this.dataForm.order_num}'`
					this.db.execSQL(checkSql).then(result => {
						if (result.length > 0) {
							this.$message.error('机构序号已存在，请重新输入！')
							return
						} else {
							// 插入机构时需要对机构名称查重
							var checkSql_1 = `select * from busi_org where name = '${this.dataForm.name}'`;
							this.db.execSQL(checkSql_1).then(result => {
								if (result.length > 0) {
									this.$message.error('机构名称已存在，请重新输入！')
								} else {
									let nowDate = this.getNowFormatDate();
									sql = `insert into busi_org ('name','code','landline','head','head_phone','address','parent_id',
											'org_type','order_num','is_enable','create_time') values (+ 
												'${this.dataForm.name}','${this.dataForm.code}','${this.dataForm.landline}','${this.dataForm.head}',
												'${this.dataForm.head_phone}','${this.dataForm.address}','${this.dataForm.parent_id}',
												'${this.dataForm.org_type}','${this.dataForm.order_num}',
												'${this.dataForm.is_enable}','${nowDate}')`;
									this.db.insertOne(sql).then(result => {
										if (result) {
											this.$message({
												message: '操作成功',
												type: 'success',
												duration: 1000,
												onClose: () => {
													this.visible = false
													this.$emit('refreshDataList')
												}
											})
										} else {
											this.$message.error('操作失败，请重试或联系管理员！')
										}
									});
								}
							});
						}
					})
				}
			}
		})
	},
	// 菜单树选中
	orgListTreeCurrentChangeHandle(data, node) {
		this.dataForm.parent_id = data.id
		this.dataForm.parentName = data.name
		// 新增机构初始化排序号
		var sql = `SELECT count(*) as sum FROM busi_org where parent_id = ` + data.id;
		this.db.execSQL(sql).then(data => {
			if (data) {
				this.dataForm.order_num = data[0].sum + 1
			}
		});
	},
	// 菜单树设置当前选中节点
	orgListTreeSetCurrentNode() {
		this.$refs.orgListTree.setCurrentKey(this.dataForm.parent_id)
		this.dataForm.parentName = (this.$refs.orgListTree.getCurrentNode() || {})['name']
	},
}
	}
</script>
