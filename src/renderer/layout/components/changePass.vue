<template>
<div>
	<el-dialog
		title="密码修改"
		:close-on-click-modal="false"
		:modal-append-to-body='false'
		:visible.sync="visible">
	<el-form :model="ruleForm" :rules="rules" ref="ruleForm" label-width="100px">
		<el-form-item label="原始密码" prop="oldPass">
			<el-input type="password" v-model="ruleForm.oldPass" autocomplete="off"></el-input>
		</el-form-item>
		<el-form-item label="新密码" prop="pass">
			<el-input type="password" v-model="ruleForm.pass" autocomplete="off"></el-input>
		</el-form-item>
		<el-form-item label="确认密码" prop="checkPass">
			<el-input type="password" v-model="ruleForm.checkPass" autocomplete="off"></el-input>
		</el-form-item>
		<el-form-item>
			<el-button @click="resetForm('ruleForm')">取消</el-button>
			<el-button type="primary" @click="submitForm('ruleForm')">确定</el-button>
		</el-form-item>
	</el-form>
	</el-dialog>
</div>
</template>

<script>
	export default {
    data() {
      var checkAge = (rule, value, callback) => {
        if (!value) {
          return callback(new Error('年龄不能为空'));
        }
        setTimeout(() => {
          if (!Number.isInteger(value)) {
            callback(new Error('请输入数字值'));
          } else {
            if (value < 18) {
              callback(new Error('必须年满18岁'));
            } else {
              callback();
            }
          }
        }, 1000);
      };
      var validatePass = (rule, value, callback) => {
        if (value === '') {
          callback(new Error('请输入密码'));
        } else {
          if (this.ruleForm.checkPass !== '') {
            this.$refs.ruleForm.validateField('checkPass');
          }
          callback();
        }
      };
      var validatePass2 = (rule, value, callback) => {
        if (value === '') {
          callback(new Error('请再次输入密码'));
        } else if (value !== this.ruleForm.pass) {
          callback(new Error('两次输入密码不一致!'));
        } else {
          callback();
        }
      };
      return {
		visible: false,
        ruleForm: {
          pass: '',
          checkPass: '',
          oldPass: ''
        },
        rules: {
		  oldPass: [
            { required: true, message: '请选输入原始密码', trigger: 'blur' }
          ],
          pass: [
            { validator: validatePass, trigger: 'blur' }
          ],
          checkPass: [
            { validator: validatePass2, trigger: 'blur' }
          ],
          age: [
            { validator: checkAge, trigger: 'blur' }
          ]
        }
      };
    },
    methods: {
		init(){
			this.visible = true
		},
      submitForm(formName) {
        this.$refs[formName].validate((valid) => {
          if (valid) {
            let token = JSON.parse(localStorage.getItem('token'))
            this.loading = true;
            this.db.execSQL(`select * from sys_user where account = '${token}'`).then(result => {
              let md5OldPassword = this.$md5(this.ruleForm.oldPass + result[0].salt)
              if (result){
                if (result[0].password == md5OldPassword){
                  let md5NewPassword = this.$md5(this.ruleForm.pass + result[0].salt)
                  this.$store.dispatch("Login", result[0]).then(() => {
                    let sql = `update sys_user set 'password' = '${md5NewPassword}'
                        where account = '${token}';`
                    this.db.insertOne(sql).then(result => {
                      if (result){
                        this.$message({
                            message: '密码修改成功，请重新登录！',
                            type: 'success',
                            duration: 500,
                            onClose: () => {
                              this.$store.dispatch("LogOut").then(() => {
                                  this.$router.push('/login')
                                });
                            }
                          })
                      }
                    })
                  }).catch(() => {
                    this.loading = false;
                  });
                }else {
                  this.$message.error('原始密码输入错误!');
                }
              }else {
                this.$message.error('用户不存在或已被禁用!');
              }
            }).catch((e) => {
              this.$message.error('用户名查询异常');
              console.log(e)
              this.loading = false;
            });
          } else {
            return false;
          }
        });
      },
      resetForm(formName) {
        this.$refs[formName].resetFields();
		    this.visible = false
      }
    }
  }
</script>
<style scoped>
	.el-select,.el-date-editor {
		width:100%
	}
</style>