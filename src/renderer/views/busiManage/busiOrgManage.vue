<template>
	<div style="padding: 15px;" class="mod-config">
		<el-form :inline="true" :model="dataForm" @keyup.enter.native="getDataList()">
			<el-form-item>
				<el-input v-model="dataForm.orgName" placeholder="机构名称" clearable></el-input>
			</el-form-item>
			<el-form-item>
				<el-cascader v-model="dataForm.orgType" :options="options" clearable/>
			</el-form-item>
			<el-form-item>
				<el-button type="primary" icon="el-icon-search" @click="getDataList()">查询</el-button>
				<el-button type="primary" icon="el-icon-circle-plus-outline" @click="addOrUpdateHandle()">新增</el-button>
				<el-button type="primary" icon="el-icon-download" @click="exportHandle()">模板导出</el-button>
				<el-button type="primary" icon="el-icon-upload2" @click="showImportBusiOrgVisible()">导入</el-button>
				<!-- <el-upload 
					style="display:inline-block;margin-left:10px;"
					action=""
					:on-change="onChange"
					:auto-upload="false"	
					:show-file-list="false"
					accept=".xls, .xlsx" >
					<el-button type="primary" icon="el-icon-upload2">导入</el-button>
				</el-upload> -->
				<!-- <el-button type="danger" @click="deleteHandle()" :disabled="dataListSelections.length <= 0">批量删除</el-button> -->
			</el-form-item>
		</el-form>
		<el-table
			:data="dataList"
			row-key="id"
			border
			v-loading="dataListLoading"
			style="width: 100%;"
		>
			<!-- <el-table-column type="selection" header-align="center" align="center" width="50"></el-table-column> -->
			<el-table-column prop="name" header-align="center" align="center" label="机构名称" width="200px"></el-table-column>
			<el-table-column prop="code" header-align="center" align="center" label="机构编码"></el-table-column>
            <el-table-column prop="landline" header-align="center" align="center" label="座机号码"></el-table-column>
            <el-table-column prop="head" header-align="center" align="center" label="负责人"></el-table-column>
            <el-table-column prop="head_phone" header-align="center" align="center" label="负责人电话"></el-table-column>
			<el-table-column prop="address" header-align="center" align="center" show-overflow-tooltip label="机构地址"></el-table-column>
			<el-table-column prop="org_type_cn" header-align="center" align="center" label="机构类型"></el-table-column>
			<el-table-column prop="order_num" header-align="center" align="center" label="排序"></el-table-column>
			<el-table-column prop="is_enable" header-align="center" align="center" label="状态">
				<template slot-scope="scope">
					<el-tag v-if="scope.row.is_enable == '0'" size="small" type="danger">禁用</el-tag>
					<el-tag v-if="scope.row.is_enable == '1'" size="small" type="primary">启用</el-tag>
				</template>
			</el-table-column>
			<el-table-column fixed="right" header-align="center" align="center" width="150" label="操作">
				<template slot-scope="scope">
					<el-button type="text" size="small" icon="el-icon-edit" @click="addOrUpdateHandle(scope.row.id)">修改</el-button>
					<el-button type="text" size="small" :icon="scope.row.is_enable == '1' ? 'el-icon-close' : 'el-icon-check'" @click="changeStatus(scope.row)">{{scope.row.is_enable == '1' ? '禁用' : '启用'}}</el-button>
					<!-- <el-button type="text" size="small" @click="deleteHandle(scope.row.ID)">删除</el-button> -->
				</template>
			</el-table-column>
		</el-table>
		<!-- 弹窗, 新增 / 修改 -->
		<add-or-update v-if="addOrUpdateVisible" ref="addOrUpdate" @refreshDataList="getDataList"></add-or-update>
		<importBusiOrg v-if="importBusiOrgVisible" ref="importBusiOrg" @refreshDataList="getDataList"/>
	</div>
</template>

<script>
	import AddOrUpdate from './busiOrgManageAddOrUpdate'
	import {treeDataTranslate} from '../../utils/utils'
	import { export_json_to_excel } from '../../utils/Export2Excel'
	import importBusiOrg from './importBusiOrg'
	import XLSX from "xlsx";
	export default {
		data () {
			return {
				value1: true,
				dataForm: {
					orgNameme: '',
					orgType: ''
				},
				dataList: [],
				pageNo: 1,
				pageSize: 10,
				totalPage: 0,
				dataListLoading: false,
				dataListSelections: [],
				addOrUpdateVisible: false,
				importBusiOrgVisible: false,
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
		components: {
			importBusiOrg,
			AddOrUpdate
		},
		created () {
			this.getDataList()
		},
		methods: {
			// 获取数据列表
			getDataList () {
				this.dataListLoading = true
				let conditions = this.dataForm.orgName ? "name like '%" + this.dataForm.orgName + "%'": '' +
								this.dataForm.orgType.length > 1 ? "org_type = '" + this.dataForm.orgType + "'": ''
				let params = {
					'pageNo': this.pageNo,
					'pageSize': this.pageSize,
					'conditions': conditions,
					'orderBy': ' order_num asc'
				}
				this.db.queryConditionNoPage('busi_org', params).then(data => {
					if (data) {
						data.rows.forEach(element => {
							let typeArr = element.org_type ? element.org_type.split(',') : []
							this.options.forEach(opt => {
								if(typeArr[0] == opt.value){
									element.org_type_cn = opt.label
									opt.children.forEach(o => {
										if(typeArr[1] == o.value){
											element.org_type_cn = element.org_type_cn + ' / ' + o.label
										}
									})
								}
							})
						});
						var temp = treeDataTranslate(data.rows, 'id')
						
						this.dataList = temp
						this.totalPage = data.total
					} else {
						this.dataList = []
						this.totalPage = 0
					}
					this.dataListLoading = false
				})
			},
			// 每页数
			sizeChangeHandle (val) {
				this.pageSize = val
				this.pageNo = 1
				this.getDataList()
			},
			// 当前页
			currentChangeHandle (val) {
				this.pageNo = val
				this.getDataList()
			},
			// 多选
			selectionChangeHandle (val) {
				this.dataListSelections = val
			},
			// 新增 / 修改
			addOrUpdateHandle (id) {
				this.addOrUpdateVisible = true
				this.$nextTick(() => {
					this.$refs.addOrUpdate.init(id)
				})
			},
			// 删除
			deleteHandle (id) {
				var ids = id ? [id] : this.dataListSelections.map(item => {
					return item.ID
				})
				this.$confirm(`确定对[id=${ids.join(',')}]进行[${id ? '删除' : '批量删除'}]操作?`, '提示', {
					confirmButtonText: '确定',
					cancelButtonText: '取消',
					type: 'warning'
				}).then(() => {
					deleteGoods({ 'ids': ids }).then((data) => {
						if (data && data.resCode === 0) {
							this.$message({
								message: '操作成功',
								type: 'success',
								duration: 1000,
								onClose: () => {
									this.getDataList()
								}
							})
						} else {
							this.$message.error(data.resDesc)
						}
					})
				}).catch(e => e)
			},
			changeStatus(row){
				var enableTemp = row.is_enable == '1' ? '0' : '1'
				var hasChildTreeNode = `select * from busi_org where is_enable = '1' and parent_id = '${row.id}'`;
				this.db.execSQL(hasChildTreeNode).then(result => {
					if(result.length > 0 && enableTemp == '0'){
						this.$message.error('存在子机构，无法禁用该机构!')
					}else {
						var sql = `update busi_org set is_enable = '${enableTemp}' where id = '${row.id}'`;
						this.db.updateSql(sql).then(result => {
							if (result){
								this.$message.success('状态更新成功!')
								this.getDataList()
							}
						});
					}
				})
			},
			exportHandle(){
				const tHeader = ['机构名称','机构编码','机构地址','座机号','负责人','负责人手机号','排序号','机要员姓名','机要员身份证号','机要员手机号','机要员职位'];
				export_json_to_excel(tHeader, [], '机构信息导入模板');
			},
			showImportBusiOrgVisible(){
				this.importBusiOrgVisible = true
				this.$nextTick(() => {
					this.$refs.importBusiOrg.init()
				})
			},
			// ----------以下为导入Excel数据功能--------------
			// 文件选择回调
			// onChange(file, fileList) {
			// 	// console.log(fileList);
			// 	this.fileData = file; // 保存当前选择文件
			// 	this.readExcel(); // 调用读取数据的方法
			// },
			// 读取数据
			// readExcel(e) {
			// 	new Promise(resolve => {
			// 		let that = this;
			// 		const files = that.fileData;
			// 		if (!files) {
			// 			//如果没有文件
			// 			return false;
			// 		} else if (!/\.(xls|xlsx)$/.test(files.name.toLowerCase())) {
			// 			this.$message.error("上传格式不正确，请上传xls或者xlsx格式");
			// 			return false;
			// 		}
			// 		const fileReader = new FileReader();
			// 		fileReader.onload = ev => {
			// 			try {
			// 				const data = ev.target.result;
			// 				const workbook = XLSX.read(data, {
			// 					type: "binary"
			// 				});
			// 				if (workbook.SheetNames.length >= 1) {
			// 					const wsname = workbook.SheetNames[0]; //取第一张表
			// 					const ws = XLSX.utils.sheet_to_json(workbook.Sheets[wsname]); //生成json表格内容
			// 					resolve(ws)
			// 				}
			// 			} catch (e) {
			// 				return false;
			// 			}
			// 		};
			// 		// 如果为原生 input 则应是 files[0]
			// 		fileReader.readAsBinaryString(files.raw);
			// 	}).then(ws => {
			// 		console.log(ws)
			// 		for (let i = 0; i < ws.length; i++) {
			// 			const temp = ws[i]
			// 			console.log(temp)
			// 			var orgCheckSql = `select id from busi_org where name = '${temp["机构名称"]}' and code = '${temp["机构编码"]}'`
			// 			this.db.execSQL(orgCheckSql).then(data => {
			// 				if(data.length > 0){
			// 					this.$message.error(`机构【${temp["机构名称"]}】已存在，无法再次插入！`)
			// 				}else {
			// 					var userCheckSql = `select id from busi_user where id_card = '${temp["机要员身份证号"]}'`
			// 					this.db.execSQL(userCheckSql).then(data => {
			// 						if(data.length > 0){
			// 							this.$message.error(`机要员身份证：' + ${temp["机要员身份证号"]} + '；姓名：' + ${temp["机要员姓名"]} +'已存在，无法再次插入！`)
			// 						}else {
			// 							// 3.开始插入机构信息
			// 								let nowDate = this.getNowFormatDate();
			// 								var sql = `insert into busi_org('name', 'code', 'landline', 'head', 'head_phone', 'address', 'order_num','is_enable', 'parent_id','create_time') values (
			// 								'${temp["机构名称"] ? temp["机构名称"] : ""}',
			// 								'${temp["机构编码"] ? temp["机构编码"] : ""}',
			// 								'${temp["座机号"] ? temp["座机号"] : ""}',
			// 								'${temp["负责人"] ? temp["负责人"] : ""}',
			// 								'${temp["负责人手机号"] ? temp["负责人手机号"] : ""}',
			// 								'${temp["机构地址"] ? temp["机构地址"] : ""}',
			// 								'${temp["排序号"] ? temp["排序号"] : 1}',
			// 								'1', '1', '${nowDate}' )`
			// 								this.db.insertOne(sql).then(data => {
			// 									// 4.开始插入用户信息
			// 									var orgIdSql = `select id from busi_org where name = '${temp["机构名称"]}' and code = '${temp["机构编码"]}'`
			// 									this.db.execSQL(orgIdSql).then(data => {
			// 										console.log(data)
			// 										var insertUserSql = `insert into busi_user('name', 'phone', 'id_card', 'position', 'org_id','create_time') values (
			// 													'${temp["机要员姓名"] ? temp["机要员姓名"] : ""}',
			// 													'${temp["机要员手机号"] ? temp["机要员手机号"] : ""}',
			// 													'${temp["机要员身份证号"] ? temp["机要员身份证号"] : ""}',
			// 													'${temp["机要员职位"] ? temp["机要员职位"] : ""}',
			// 													'${data[0].id}', '${nowDate}' )`
			// 										this.db.insertOne(insertUserSql).then(data => {
			// 											this.getDataList()
														
			// 											console.log(data)
			// 										})
			// 									})
												
			// 								})
			// 						}
			// 					})
			// 				}
			// 			})
			// 		}
					
			// 	})
				
			// },
		}
	}
</script>
