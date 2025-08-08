<template>
	<el-dialog
		title="存档记录"
		:close-on-click-modal="false"
		:visible.sync="visible">
		<el-form
			:model="dataForm"
			:rules="dataRule"
			ref="dataForm"
			@keyup.enter.native="dataFormSubmit()"
			label-width="120px"	>
            <el-form-item label="存档说明报告" prop="archive_report">
				<el-input v-model="dataForm.archive_report" placeholder="请填写存档说明报告" type="textarea" maxlength="100" show-word-limit></el-input>
			</el-form-item>
		</el-form>
		<span slot="footer" class="dialog-footer">
			<el-button @click="visible = false">取消</el-button>
			<el-button type="primary" @click="dataFormSubmit()">确定</el-button>
		</span>
	</el-dialog>
</template>

<script>
	export default {
		data () {
			return {
				visible: false,
				dataForm: {
					ids: [],
					archive_report: '',
				},
				dataRule: {
					archive_report: [
						{ required: true, message: '收报类型不能为空', trigger: 'blur' },
					]
				}
			}
		},
		methods: {
			init (ids) {
				this.dataForm.ids = ids
				this.visible = true
			},
			// 表单提交
			dataFormSubmit () {
				this.$refs['dataForm'].validate((valid) => {
					if (valid) {
						var sql = "update receive_record set is_archive = '1', archive_report = '" + this.dataForm.archive_report + "' where id in (" + this.dataForm.ids.join(',') +")";
						this.db.execSQL(sql);
						this.$message({
							message: '归档完成',
							type: 'success',
							duration: 1000,
							onClose: () => {
								this.visible = false
								this.$emit('refreshDataList')
							}
						})
					}
				})
			},
		}
	}
</script>
