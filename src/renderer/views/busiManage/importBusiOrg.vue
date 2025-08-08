<template>
	<div>
		<el-dialog
      		class="dialog"
			width="50%"
			title="机构导入"
			:close-on-click-modal="false"
			@close="close"
			:visible.sync="visible">
			<el-form :inline="true" :model="dataForm" ref="dataForm" :rules="dataRule">
				<el-form-item prop="orgType">
					<el-cascader v-model="dataForm.orgType" :options="options" clearable/>
				</el-form-item>
				<el-form-item>
					<el-upload 
						style="display:inline-block;margin-left:10px;"
						action=""
						:on-change="onChange"
						:auto-upload="false"	
						:show-file-list="false"
						accept=".xls, .xlsx" >
						<el-button type="primary">选择文件</el-button>
					</el-upload>
				</el-form-item>
			</el-form>
		</el-dialog>
	</div>
</template>

<script>
	import XLSX from "xlsx";
	export default {
		data () {
			return {
				visible: false,
				parentId: '',
				dataForm: {
					orgType: ''
				},
				dataRule: {
					orgType: [
						{ required: false, message: '机构类型不能为空', trigger: 'change' }
					],
				},
				options: [{
					value: '1',
					label: '纵向单位',
					children: [{
							value: '2',
							label: '自治区'
						},{
							value: '3',
							label: '地州市'
						},{
							value: '4',
							label: '县市区'
						}]
					},{
					value: '5',
					label: '横向单位',
					children: [
						{
							value: '6',
							label: '地直单位'
						},{
							value: '7',
							label: '驻和单位'
						}]
					},{
					value: '8',
					label: '其他单位',
					children: [
						{
							value: '9',
							label: '手动录入'
						}]
					},
				],
			}
		},
		methods: {
			init(){
				this.visible = true
			},
			// ----------以下为导入Excel数据功能--------------
			// 文件选择回调
			onChange(file) {
				this.options.forEach(opt => {
					if(this.dataForm.orgType[0] == opt.value){
						opt.children.forEach(o => {
							if(this.dataForm.orgType[1] == o.value){
								this.parentId = o.value
							}
						})
					}
				})
				// return
				console.log(this.dataForm.orgType);
				if(this.dataForm.orgType.length < 1){
					this.$message.error('请选择机构类型！')
					return 
				}
				this.fileData = file; // 保存当前选择文件
				this.readExcel(); // 调用读取数据的方法
			},
			// 读取数据
			readExcel(e) {
				new Promise(resolve => {
					let that = this;
					const files = that.fileData;
					if (!files) {
						//如果没有文件
						return false;
					} else if (!/\.(xls|xlsx)$/.test(files.name.toLowerCase())) {
						this.$message.error("上传格式不正确，请上传xls或者xlsx格式");
						return false;
					}
					const fileReader = new FileReader();
					fileReader.onload = ev => {
						try {
							const data = ev.target.result;
							const workbook = XLSX.read(data, {
								type: "binary"
							});
							if (workbook.SheetNames.length >= 1) {
								const wsname = workbook.SheetNames[0]; //取第一张表
								const ws = XLSX.utils.sheet_to_json(workbook.Sheets[wsname]); //生成json表格内容
								resolve(ws)
							}
						} catch (e) {
							return false;
						}
					};
					// 如果为原生 input 则应是 files[0]
					fileReader.readAsBinaryString(files.raw);
				}).then(ws => {
					console.log(ws)
					for (let i = 0; i < ws.length; i++) {
						const temp = ws[i]
						console.log(temp)
						var orgCheckSql = `select id from busi_org where name = '${temp["机构名称"]}' and code = '${temp["机构编码"]}'`
						this.db.execSQL(orgCheckSql).then(data => {
							if(data.length > 0){
								this.$message.error(`机构【${temp["机构名称"]}】已存在，无法再次插入！`)
							}else {
								var userCheckSql = `select id from busi_user where id_card = '${temp["机要员身份证号"]}'`
								this.db.execSQL(userCheckSql).then(data => {
									if(data.length > 0){
										this.$message.error(`机要员身份证：'${temp["机要员身份证号"]}'；姓名：'${temp["机要员姓名"]}'已存在，无法再次插入！`)
									}else {
										// 3.开始插入机构信息
											let nowDate = this.getNowFormatDate();
											var sql = `insert into busi_org('name', 'code', 'landline', 'head', 'head_phone', 
											'address', 'order_num','is_enable', 'parent_id','create_time','org_type') values (
											'${temp["机构名称"] ? temp["机构名称"] : ""}',
											'${temp["机构编码"] ? temp["机构编码"] : ""}',
											'${temp["座机号"] ? temp["座机号"] : ""}',
											'${temp["负责人"] ? temp["负责人"] : ""}',
											'${temp["负责人手机号"] ? temp["负责人手机号"] : ""}',
											'${temp["机构地址"] ? temp["机构地址"] : ""}',
											'${temp["排序号"] ? temp["排序号"] : 1}',
											'1', '${this.parentId}', '${nowDate}', '${this.dataForm.orgType}' )`
											this.db.insertOne(sql).then(data => {
												// 4.开始插入用户信息
												var orgIdSql = `select id from busi_org where name = '${temp["机构名称"]}' and code = '${temp["机构编码"]}'`
												this.db.execSQL(orgIdSql).then(data => {
													console.log(data)
													var insertUserSql = `insert into busi_user('name', 'phone', 'id_card', 'position', 'org_id','create_time','is_enable','type') values (
																'${temp["机要员姓名"] ? temp["机要员姓名"] : ""}',
																'${temp["机要员手机号"] ? temp["机要员手机号"] : ""}',
																'${temp["机要员身份证号"] ? temp["机要员身份证号"] : ""}',
																'${temp["机要员职位"] ? temp["机要员职位"] : ""}',
																'${data[0].id}', '${nowDate}', '1', '1' )`
													this.db.insertOne(insertUserSql).then(data => {
														this.$message.success('导入成功！')
														this.visible = false
														this.$emit('refreshDataList')
													})
												})
												
											})
									}
								})
							}
						})
					}
					
				})
				
			},
			close(){
				this.$emit('refreshDataList')
			},
		}
	}
</script>

<style lang="scss" scoped>
 .el-dialog-div{
    height: 600px;
	overflow: auto;
	}
 
</style>