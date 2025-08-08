<template>
	<el-dialog
		width="40%"
		title="请输入激活码"
		:close-on-click-modal="false"
		:close-on-press-escape="false"
		:show-close="false"
		:center="true"
		
		:visible.sync="visible">
		<div style="padding: 15px;" class="mod-config">
			<el-form :model="dataForm" :rules="rules" ref="dataForm" label-width="100px">
				<el-row :gutter="24">
					<el-col :span="24">
						<el-form-item label="激活码" prop="activiteCode">
							<el-input type="activiteCode" v-model="dataForm.activiteCode" autocomplete="off"></el-input>
						</el-form-item>
					</el-col>
				</el-row>
				<el-row :gutter="24">
					<el-col :span="12" :offset="6">
						<el-form-item>
							<!-- <el-button @click="resetForm('dataForm')">取消</el-button> -->
							<el-button type="primary" @click="submitForm('dataForm')">确定</el-button>
						</el-form-item>
					</el-col>
				</el-row>
			</el-form>
			<el-divider><i class="el-icon-mobile-phone"></i></el-divider>
      		<br>
			<span style="display: block;text-align: center;"> 
				<i class="el-icon-s-promotion"></i> 联系电话: <i>0991-2311911</i>&nbsp;&nbsp;&nbsp;&nbsp;
				<i class="el-icon-phone"></i> 客户服务热线: <i>0991-7978222</i>
			</span>
		</div>
	</el-dialog>
</template>

<script>
	export default {
		data () {
			let valid = function (rule, value, callback) {
              if (!value) {
                return callback(new Error('请输入激活码'));
              }
              let daxie = /^[A-Z]+$/.test(value.substring(0, 1));
              let xiaoxie = /^[a-z]+$/.test(value.charAt(value.length - 1));
              if (value.length == 13 && daxie && xiaoxie) {
                callback();
              } else {
                callback(new Error('激活码校验失败，请重新输入'));
              }
            }
			return {
				tipContent: '',
				visible: false,
				dataForm: {
					activiteCode: '',
				},
				rules: {
					activiteCode: [
						{ validator: valid, trigger: 'blur' }
					],
				}
			}
		},
		mounted(){
			this.tipContent = "软件到期时间：" + localStorage.getItem('tOverdue');
		},
		methods: {
			init (){
				this.visible = true
			},
			submitForm(formName) {
				this.$refs[formName].validate((valid) => {
				if (valid) {
					// 设置过期时间
					var t1 = this.dataForm.activiteCode.slice(2)
					var unixTs = t1.substring(0, t1.length - 1)
					console.log(this.$moment().unix(), Number(unixTs));
					if(this.$moment().unix() > Number(unixTs)){
						this.$message.error('激活码已经过期，激活失败！')
						return
					}else {
						let tOverdue = this.$moment(Number(unixTs.concat('000'))).format('YYYY-MM-DD')
						let sql = `update sys_dic set 'value' = '${this.dataForm.activiteCode}' where key = 'tOverdue';`
						this.db.insertOne(sql).then(result => {
							if (result){
								this.$message.success('激活成功')
								localStorage.setItem('tOverdue', tOverdue);
								this.visible = false
							}
						})
					}
					
				} else {
					return false;
				}
				});
			},
			resetForm(formName) {
				this.$refs[formName].resetFields();
			}
		}
	}
</script>