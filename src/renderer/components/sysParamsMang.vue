<template>
<div>
	<el-dialog
		title="系统配置管理"
		:close-on-click-modal="false"
		:modal-append-to-body='false'
		:visible.sync="visible">
	<el-form :model="ruleForm" :rules="rules" ref="ruleForm" label-width="160px">
    <el-row :gutter="24">
				<el-col :span="12">
          <el-form-item label="登录过期时间(分钟)" prop="otime">
          <el-input-number v-model="ruleForm.otime" controls-position="right" :min="1"></el-input-number>
        </el-form-item>
        </el-col>
    </el-row>
		<el-form-item>
			<el-button @click="resetForm('ruleForm')">关闭</el-button>
			<el-button type="primary" @click="submitForm('ruleForm')">提交</el-button>
		</el-form-item>
	</el-form>
	</el-dialog>
</div>
</template>

<script>
	export default {
    data() {
      return {
		    visible: false,
        ruleForm: {
          otime: '',
        },
        rules: {
		      otime: [
            { required: true, message: '请选输入过期时间', trigger: 'blur' }
          ],
        }
      };
    },
    methods: {
      init(){
        this.visible = true
        this.db.execSQL(`select * from sys_dic where key = 'tOut'`).then(result => {
          if(result.length > 0){
            this.ruleForm.otime = result[0].value
          }
        })
      },
      submitForm(formName) {
        this.$refs[formName].validate((valid) => {
          if (valid) {
            let sql = `update sys_dic set 'value' = '${this.ruleForm.otime}' where key = 'tOut';`
            this.db.insertOne(sql).then(result => {
              if (result){
                this.$store.dispatch("SetOTime", this.ruleForm.otime)
                this.$message.success('修改成功')
              }
            })
          } else {
            return false;
          }
        });
      },
      resetForm(formName) {
        // this.$refs[formName].resetFields();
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