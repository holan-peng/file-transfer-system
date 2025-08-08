<template>
	<el-dialog v-if="visible" :title="!dataForm.id ? '新增机要员' : '修改机要员【' + this.dataForm.name + '】的信息'" :close-on-click-modal="false"
		:visible.sync="visible">
		<el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()"
			label-width="100px">
			<el-row :gutter="20">
				<el-col :span="24">
					<el-form-item label="机构名称" prop="org_name">
						<el-input v-model="dataForm.org_name" placeholder="请输入机构名称" disabled></el-input>
					</el-form-item>
				</el-col>
				<el-col :span="12">
					<el-form-item label="姓名" prop="name">
						<el-input v-model="dataForm.name" placeholder="请输入姓名"></el-input>
					</el-form-item>
					<el-form-item label="手机号" prop="phone">
						<el-input v-model="dataForm.phone" placeholder="请输入手机号"></el-input>
					</el-form-item>
				</el-col>
				<el-col :span="12">
					<el-form-item label="身份证" prop="id_card">
						<el-input v-model="dataForm.id_card" placeholder="请输入身份证"></el-input>
					</el-form-item>
					<el-form-item label="职位" prop="position">
						<el-input v-model="dataForm.position" placeholder="请输入职位"></el-input>
					</el-form-item>
				</el-col>
				<el-col :span="12">
					<el-form-item label="人员类型" prop="type">
						<el-select v-model="dataForm.type" placeholder="请选择人员类型" clearable>
							<el-option v-for="item in typeOptions" :key="item.value" :label="item.label"
								:value="item.value"></el-option>
						</el-select>
					</el-form-item>
				</el-col>

			</el-row>
		</el-form>
		<span slot="footer" class="dialog-footer">
			<el-button @click="visible = false">取消</el-button>
			<el-button type="primary" icon="el-icon-zoom-in" @click="readIdCard()">读取身份证</el-button>
			<el-button type="primary" @click="dataFormSubmit()">确定</el-button>
		</span>
	</el-dialog>
</template>

<script>
export default {
	data() {
		var validatePhone = (rule, value, callback) => {
			if (!value) {
				return callback(new Error("手机号不能为空"));
			}
			if ((!/^1[1234567890]\d{9}$/.test(value))) {
				callback(new Error('手机号格式错误，请检查！'));
			}
			callback();
		};
		var validateIDcard = (rule, value, callback) => {
			if (!value) {
				return callback(new Error("身份证号不能为空"));
			}
			if (!/(^\d{15}$)|(^\d{17}(\d|X|x)$)/.test(value)) {
				callback(new Error("你输入的身份证长度或格式错误"));
			}
			//身份证城市
			var aCity = {
				11: "北京",
				12: "天津",
				13: "河北",
				14: "山西",
				15: "内蒙古",
				21: "辽宁",
				22: "吉林",
				23: "黑龙江",
				31: "上海",
				32: "江苏",
				33: "浙江",
				34: "安徽",
				35: "福建",
				36: "江西",
				37: "山东",
				41: "河南",
				42: "湖北",
				43: "湖南",
				44: "广东",
				45: "广西",
				46: "海南",
				50: "重庆",
				51: "四川",
				52: "贵州",
				53: "云南",
				54: "西藏",
				61: "陕西",
				62: "甘肃",
				63: "青海",
				64: "宁夏",
				65: "新疆",
				71: "台湾",
				81: "香港",
				82: "澳门",
				91: "国外"
			};
			if (!aCity[parseInt(value.substr(0, 2))]) {
				callback(new Error("你的身份证地区非法"));
			}
			// 出生日期验证
			var sBirthday = (
				value.substr(6, 4) +
				"-" +
				Number(value.substr(10, 2)) +
				"-" +
				Number(value.substr(12, 2))
			).replace(/-/g, "/"),
				d = new Date(sBirthday);
			if (
				sBirthday !=
				d.getFullYear() + "/" + (d.getMonth() + 1) + "/" + d.getDate()
			) {
				callback(new Error("身份证上的出生日期非法"));
			}

			// 身份证号码校验
			var sum = 0,
				weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2],
				codes = "10X98765432";
			for (var i = 0; i < value.length - 1; i++) {
				sum += value[i] * weights[i];
			}
			var last = codes[sum % 11]; //计算出来的最后一位身份证号码
			if (value[value.length - 1] != last) {
				callback(new Error("你输入的身份证号非法"));
			}
			callback();
		};
		return {
			visible: false,
			dataForm: {
				id: 0,
				org_id: '',
				org_name: '',
				name: '',
				phone: '',
				id_card: '',
				position: '',
				type: '',
			},
			dataRule: {
				name: [
					{ required: true, message: '姓名不能为空', trigger: 'blur' }
				],
				phone: [
					{ required: false, trigger: 'blur', }
				],
				id_card: [
					{ required: false, trigger: 'blur', }
				],
				type: [
					{ required: true, message: '请选择人员类型', trigger: 'change' }
				],
			},
			typeOptions: [
				{
					value: '1',
					label: "机要员",
				}, {
					value: '2',
					label: "工作人员",
				}
			]
		}
	},
	methods: {
		init(id, org_id, org_name) {
			this.dataForm.id = id || 0
			if(!id) {
				this.dataForm = {
					id: 0,
					org_id: '',
					org_name: '',
					name: '',
					phone: '',
					id_card: '',
					position: '',
					type: '',
				}
			}
			this.dataForm.org_id = org_id
			this.dataForm.org_name = org_name
			this.visible = true
			this.$nextTick(() => {
				this.$refs['dataForm'].resetFields()
				if (this.dataForm.id) {
					var sql = `select * from busi_user where id = '${this.dataForm.id}'`;
					this.db.execSQL(sql).then(data => {
						if (data) {
							data = data[0]
							this.dataForm.type = data.type
							this.dataForm.name = data.name
							this.dataForm.phone = data.phone
							this.dataForm.id_card = data.id_card
							this.dataForm.position = data.position
							this.dataForm.is_enable = data.is_enable
						}
					});
				}
			})
		},
		// 表单提交
		dataFormSubmit() {
			this.$refs['dataForm'].validate((valid) => {
				if (valid) {
					var sql = ""
					if (this.dataForm.id) {
						sql = `update busi_user 
									set name = '${this.dataForm.name}',
										type = '${this.dataForm.type}',
										phone = '${this.dataForm.phone}',
										id_card = '${this.dataForm.id_card}',
										position = '${this.dataForm.position}' 
									where id = '${this.dataForm.id}';`;
						this.db.submitSql(sql).then(result => {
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
					} else {
						var finCommSql = `select count(*) as cc from busi_user where is_enable = '1' and type = '1' and org_id = '${this.dataForm.org_id}'`
						this.db.execSQL(finCommSql).then(result => {
							if (result[0].cc == 2 && this.dataForm.type == '1') {
								this.$message.error('操作失败，该机构已存在两名机要员类型用户，无法新增！')
							}

							var idCardRepeat = `select count(*) as cc from busi_user where is_enable = '1' and type = '1' and id_card = '${this.dataForm.id_card}'`
							this.db.execSQL(idCardRepeat).then(result => {
								if (result[0].cc > 0) {
									this.$message.error('操作失败，身份证号重复，无法新增！')
								} else {
									let nowDate = this.getNowFormatDate();
									sql = `insert into busi_user ('name','phone','id_card','position','org_id','create_time','is_enable', 'type') values (
										'${this.dataForm.name}','${this.dataForm.phone}','${this.dataForm.id_card}',
										'${this.dataForm.position}','${this.dataForm.org_id}','${nowDate}','1', '${this.dataForm.type}');`;
									this.db.submitSql(sql).then(result => {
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
						})
					}
				}

			})
		},
		readIdCard() {
			this.$http.post('http://127.0.0.1:18889/api/connect').then(response => {
				if (response.status != 200) {
					this.$message.error(`读卡器连接失败，请检查端口或读卡程序是否启动：${response.statusText}`)
				} else {
					this.$http.post('http://127.0.0.1:18889/api/readCard').then(response => {
						if (response.status != 200) {
							this.$message.error(`读卡失败：${response.statusText}`)
						} else {
							let resBody = response.body
							if (resBody.resultFlag != 0) {
								this.$message.error(`读卡失败：${resBody.errorMsg}`)
							} else {
								let idcard = resBody.resultContent
								this.dataForm.id_card = idcard.certNumber
								this.dataForm.name = idcard.partyName
							}
						}
					}, response => {
						console.log(response);
					});
				}
			}, response => {
				console.log(response);
			});
		},
	}
}
</script>
