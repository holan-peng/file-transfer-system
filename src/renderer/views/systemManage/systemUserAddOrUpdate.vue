<template>
	<el-dialog
		:title="!dataForm.id ? '用户新增' : '用户修改' "
		:close-on-click-modal="false"
		:visible.sync="visible">
		<el-form
			:model="dataForm"
			:rules="dataRule"
			ref="dataForm"
			@keyup.enter.native="dataFormSubmit()"
			label-width="100px">

			<el-row :gutter="20">
				<el-col :span="12">
					<el-form-item label="登录账号" prop="account">
						<el-input v-model="dataForm.account" placeholder="请输入登录账号" :disabled="dataForm.id > 0"></el-input>
					</el-form-item>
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
					<el-form-item label="用户类型" prop="type">
						<el-select v-model="dataForm.type" placeholder="请选择用户类型">
							<el-option
								v-for="item in typeOptions"
								:key="item.value"
								:label="item.label"
								:value="item.value"
							></el-option>
						</el-select>
					</el-form-item>
				</el-col>
			</el-row>
			<!-- <el-form-item label="启用" prop="status">
				<el-select v-model="dataForm.status" placeholder="是否启用">
					<el-option
						v-for="item in statusOptions"
						:key="item.value"
						:label="item.label"
						:value="item.value"
					></el-option>
				</el-select>
			</el-form-item> -->
		</el-form>
		<span slot="footer" class="dialog-footer">
			<el-button @click="visible = false">取消</el-button>
			<el-button type="primary" @click="dataFormSubmit()">确定</el-button>
		</span>
	</el-dialog>
</template>

<script>
	import { validatPhone } from "@/utils/validate";
	export default {
		data () {
			var validatePhone = (rule, value, callback) => {
				if (!value) {
					return callback(new Error("手机号不能为空"));
				}
				if((!/^1[1234567890]\d{9}$/.test(value))) {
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
				fileList: [],
				visible: false,
				dataForm: {
					id: 0,
					account: '',
					name: '',
					phone: '',
					id_card: '',
					position: '',
					role: '',
					type: '2',
					avatar: '',
					is_enable: '1',
					salt: ''
				},
				dataRule: {
					account: [
						{ required: true, message: '登录账号不能为空', trigger: 'blur' },
					],
					name: [
						{ required: true, message: '姓名不能为空', trigger: 'blur' }
					],
					phone: [
						{ required: false, trigger: 'blur', validator: validatePhone }
					],
					id_card: [
						{ required: false, trigger: 'blur', validator: validateIDcard }
					],
					type: [
						{ required: false, message: '用户角色不能为空', trigger: 'blur' }
					]
				},
				typeOptions: [
					{
						value: '1',
						label: "管理员",
					},
					{
						value: '2',
						label: "操作员",
					}
				],
				statusOptions: [
					{
						value: 1,
						label: "启用",
					},
					{
						value: 0,
						label: "禁用",
					},
				]
			}
		},
		methods: {
			init (id) {
				this.dataForm.id = id || 0
				this.visible = true
				this.$nextTick(() => {
					this.$refs['dataForm'].resetFields()
					if (this.dataForm.id) {
						var sql = "select * from sys_user " + " where id = '" + this.dataForm.id + "'" ;
						this.db.execSQL(sql).then(data => {
							if (data){
								data = data[0]
								this.dataForm.account = data.account
								this.dataForm.name = data.name
								this.dataForm.phone = data.phone
								this.dataForm.id_card = data.id_card
								this.dataForm.position = data.position
								this.dataForm.type = data.type
								this.dataForm.is_enable = data.is_enable
							}
						});
					}
				})
			},
			// 表单提交
			dataFormSubmit () {
				this.$refs['dataForm'].validate((valid) => {
					if (valid) {
						var sql = ""
						if (this.dataForm.id) {
							sql = `update sys_user set account = '${this.dataForm.account}'
							,name = '${this.dataForm.name}'
							,id_card = '${this.dataForm.id_card}'
							,phone = '${this.dataForm.phone}'
							,position = '${this.dataForm.position}'
							,type = '${this.dataForm.type}'
							,is_enable = '${this.dataForm.is_enable}'
							where id = '${this.dataForm.id}';`
							this.db.updateSql(sql).then(result => {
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
						} else {
							var checkSql_1 = "select * from sys_user " + " where account = '" + this.dataForm.account + "'" ;
							this.db.execSQL(checkSql_1).then(result => {
								if (result.length > 0){
									this.$message.error('登录账号存在，请重新输入！')
								}else {
								}
							});
							// 默认密码6个1，用户登录之后需要修改密码
							let defaultPassword = '111111'
							this.createCode()
							let password = this.$md5(defaultPassword + this.salt)
							let nowDate = this.getNowFormatDate();
							sql = `insert into sys_user ('account','password','salt','name','phone','id_card','position','type','is_enable','create_time') values ( 
								'${this.dataForm.account}','${password}','${this.salt}','${this.dataForm.name}',
								'${this.dataForm.phone}','${this.dataForm.id_card}','${this.dataForm.position}','${this.dataForm.type}',
								'${this.dataForm.is_enable}','${nowDate}');` 
							this.db.insertOne(sql).then(result => {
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
					}
				})
			},
			createCode() {
				var code = '';
				//设置长度，这里看需求，我这里设置了4
				var codeLength = 4;
				//设置随机字符
				var random = new Array(0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'Z', 'G', 'M', 'B',);
				//循环codeLength 我设置的4就是循环4次
				for (var i = 0; i < codeLength; i++) {
					//设置随机数范围,这设置为0 ~ 36
					var index = Math.floor(Math.random() * 9);
					//字符串拼接 将每次随机的字符 进行拼接
					code += random[index];
				}
				//将拼接好的字符串赋值给展示的code
				this.salt = code;
			},
			beforeUpload (file) {
				const isLt2M = file.size / 1024 / 1024 < 100;
				if (!isLt2M) {
					this.$message.error("上传图片大小不能超过 100MB!");
					return false;
				}
				// 这里需要使用自己的上传方法，所以action置空
				let fd = new FormData();
				fd.append("file", file);
				uploadFile(fd).then((res) => {
					if (res && res.resCode == "0") {
						// console.log(res.result.fileId)
						// console.log(res.result.fileIPath)
						this.dataForm.imgSrc = res.result.filePath
						this.$message({
							message: "文件上传成功",
							type: "success",
							duration: 1000
						});
					}
				});
			},
			handleRemove (file, fileList) {
				console.log(file, fileList);
			},
			handlePreview (file) {
				console.log(file);
			},
			handleExceed (files, fileList) {
				this.$message.warning(
					`当前限制选择 1 个文件，本次选择了 ${files.length} 个文件，共选择了 ${files.length + fileList.length
					} 个文件`
				);
			},
			beforeRemove (file, fileList) {
				return this.$confirm(`确定移除 ${file.name}？`);
			},
		}
	}
</script>
