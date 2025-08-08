<template>
	<div style="padding: 15px;" class="mod-config">
		<el-form :inline="true" :model="dataForm" @keyup.enter.native="getDataList()">
			<!-- <el-form-item>
				<el-input v-model="dataForm.unicode" placeholder="自动生成流水号" clearable></el-input>
			</el-form-item> -->
			<el-form-item>
				<el-input v-model="dataForm.title" placeholder="标题(内容标号)" clearable></el-input>
			</el-form-item>
			<el-form-item>
				<el-input v-model="dataForm.receive_org" placeholder="来电单位" clearable></el-input>
			</el-form-item>
			<el-form-item>
				<el-input v-model="dataForm.original_code" placeholder="原电编号" clearable></el-input>
			</el-form-item>
			<el-form-item>
				<el-input v-model="dataForm.code" placeholder="发方编号" clearable></el-input>
			</el-form-item>
			<el-form-item>
				<el-date-picker
					v-model="dataForm.pickDate"
					type="daterange"
					range-separator="-"
					start-placeholder="发文日期"
					end-placeholder="发文日期"
					value-format="yyyy-MM-dd">
				</el-date-picker>
			</el-form-item>
			<el-form-item>
				<el-select v-model="dataForm.level" placeholder="请选择等级" clearable>
					<el-option
						v-for="item in levelOptions"
						:key="item.value"
						:label="item.label"
						:value="item.value"
					></el-option>
				</el-select>
			</el-form-item>
			<el-form-item>
				<el-select v-model="dataForm.security_level" placeholder="请选择密级" clearable>
					<el-option
						v-for="item in securityLevelOptions"
						:key="item.value"
						:label="item.label"
						:value="item.value"
					></el-option>
				</el-select>
			</el-form-item>
			<el-form-item>
				<el-select v-model="dataForm.is_activate" placeholder="请选择状态" clearable>
					<el-option
						v-for="item in activateOptions"
						:key="item.value"
						:label="item.label"
						:value="item.value"
					></el-option>
				</el-select>
			</el-form-item>
			<el-form-item>
				<el-button type="primary" icon="el-icon-search" @click="getDataList()">查询</el-button>
				<el-button type="primary" icon="el-icon-circle-plus-outline" @click="addOrUpdateHandle()">新增</el-button>
				<el-button type="primary" icon="el-icon-download" @click="exportHandle()">导出</el-button>
				<el-upload
					style="display:inline-block;margin-left:10px;"
					action=""
					:on-change="onChange"
					:auto-upload="false"
					:show-file-list="false"
					accept=".xls, .xlsx" >
					<el-button type="primary" icon="el-icon-upload2">导入</el-button>
				</el-upload>
			</el-form-item>
		</el-form>
		<el-table
			:data="dataList"
			row-key="id"
			v-loading="dataListLoading"
			border
			style="width: 100%;"
			:default-sort = "sortFormat"
		>
			<el-table-column prop="unicode" header-align="center" align="center" show-overflow-tooltip label="和材料发编号" width="200" fixed>
				<template slot-scope="scope">
					<a @click="showRecord(scope.row)" style="color:#409EFF;cursor:pointer">{{scope.row.unicode}}</a>
				</template>
			</el-table-column>
			<!-- <el-table-column prop="flow_code" header-align="center" align="center" label="和材料发编号"  width="120">
				<template slot-scope="scope">
					<span v-if="scope.row.is_activate > 0"><a @click="showRecord(scope.row)" style="color:#409EFF;cursor:pointer">{{scope.row.flow_code}}</a></span>
					<span v-if="scope.row.is_activate == 0">{{scope.row.flow_code}}</span>
				</template>
			</el-table-column> -->
			<el-table-column prop="title" header-align="center" align="center" show-overflow-tooltip label="标题" width="200" ></el-table-column>
			<el-table-column prop="receive_org" header-align="center" align="center" label="来电单位"  width="120" ></el-table-column>
			<el-table-column prop="create_time" header-align="center" align="center" label="发文日期" width="180"></el-table-column>
			<!-- <el-table-column prop="is_activate" header-align="center" align="center" label="状态"  width="80" sortable>
				<template slot-scope="scope">
					<el-tag v-if="scope.row.is_activate == '1'" type="success">办理中</el-tag>
					<el-tag v-else type="warning">草稿</el-tag>
				</template>
			</el-table-column> -->
			<el-table-column prop="level" header-align="center" align="center" label="等级"  width="80" sortable>
				<template slot-scope="scope">
					<el-tag v-if="scope.row.level == '1'" type="danger">特提</el-tag>
					<el-tag v-else-if="scope.row.level == '2'" type="warning">特急</el-tag>
					<el-tag v-else-if="scope.row.level == '3'" type="info">加急</el-tag>
					<el-tag v-else-if="scope.row.level == '4'" type="success">平急</el-tag>
				</template>
			</el-table-column>
			<el-table-column prop="security_level" header-align="center" align="center" label="密级"  width="80" sortable>
				<template slot-scope="scope">
					<el-tag v-if="scope.row.security_level == '1'" type="danger">绝密</el-tag>
					<el-tag v-else-if="scope.row.security_level == '2'" type="warning">机密</el-tag>
					<el-tag v-else-if="scope.row.security_level == '3'" type="info">秘密</el-tag>
					<el-tag v-else-if="scope.row.security_level == '4'" type="success">明电</el-tag>
					<el-tag v-else-if="scope.row.security_level == '5'" type="success">内部</el-tag>
					<span v-else>-</span>
				</template>
			</el-table-column>
			
			<el-table-column prop="original_code" header-align="center" align="center" label="原电编号"  width="120"></el-table-column>
			<el-table-column prop="code" header-align="center" align="center" label="发方编号" width="120"></el-table-column>
			<el-table-column prop="page_num" header-align="center" align="center" label="页数" width="60"></el-table-column>
			<el-table-column prop="remark" header-align="center" align="center" label="备注" width="200"></el-table-column>
			
			<el-table-column prop="operator" header-align="center" align="center" label="操作员" width="120"></el-table-column>
			<el-table-column prop="create_time" header-align="center" align="center" label="登记时间" width="160"></el-table-column>
			<el-table-column fixed="right" header-align="center" align="center" width="240" label="操作">
				<template slot-scope="scope">
					<el-button type="text" size="small" icon="el-icon-document" @click="detailsHandle(scope.row.id)">详情</el-button>
					<el-button type="text" size="small" icon="el-icon-edit" @click="addOrUpdateHandle(scope.row.id)">修改</el-button>
					<el-button type="text" size="small" icon="el-icon-delete" @click="deleteRow(scope.row.id)" v-if="loginUserId == 1">删除</el-button>
					<el-button type="text" size="small" icon="el-icon-s-flag" @click="activityHandle(scope.row.id)" :disabled="scope.row.is_activate > 0">申请办理</el-button>
					<el-button type="text" size="small" icon="el-icon-s-tools" @click="showOrgManage(scope.row.id)">机构管理</el-button>
					<!-- <el-button type="text" size="small" icon="el-icon-share" @click="issueHandle(scope.row.id, scope.row.title, scope.row.receive_org ,scope.row.original_code)">办理</el-button> -->
				</template>
			</el-table-column>
		</el-table>
		<el-pagination
			@size-change="sizeChangeHandle"
			@current-change="currentChangeHandle"
			:current-page="pageNo"
			:page-sizes="[10, 20, 50, 100]"
			:page-size="pageSize"
			:total="totalPage"
			layout="total, sizes, prev, pager, next, jumper"
		></el-pagination>
		<!-- 弹窗, 新增 / 修改 / 详情-->
		<add-or-update v-if="addOrUpdateVisible" ref="addOrUpdate" @refreshDataList="getDataList"></add-or-update>
		<details-show v-if="detailsVisible" ref="details" @refreshDataList="getDataList"></details-show>
		<show-record v-if="ReceiveShowRecordVisible" ref="showRecord" @refreshDataList="getDataList"></show-record>
		<revOrgManage v-if="revOrgManageVisible" ref="revOrgManage"/>
		<issue v-if="issueVisible" ref="issue" @refreshDataList="getDataList"></issue>
	</div>
</template>

<script>
	import AddOrUpdate from './receiveFileManageAddOrUpdate'
	import detailsShow from './receiveFileManageDetails'
	import showRecord from './receiveShowRecord'
	import revOrgManage from './revOrgManage'
	import issue from './receiveFileIssue'
	import { export_json_to_excel } from '../../../utils/Export2Excel'
	import {formatJson, PrefixZero} from '../../../utils/utils'
	import XLSX from "xlsx";
	import { format } from "date-fns";
	export default {
		data () {
			return {
				loginUserId: '',
				fileType: '-4',
				simpSpell: '和材料发',
				fileData: '',
				dataForm: {
					unicode: '',
					title: '',
					type: '',
					level: '',
					pickDate: [],
					security_level: '',
					receive_org: '', 
					original_code: '', 
					code: '',
					is_activate: '',
				},
				dataList: [],
				pageNo: 1,
				pageSize: 10,
				totalPage: 0,
				dataListLoading: false,
				dataListSelections: [],
				addOrUpdateVisible: false,
				detailsVisible: false,
				issueVisible: false,
				ReceiveShowRecordVisible: false,
				revOrgManageVisible: false,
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
					},{
						value: 4,
						label: "明电",
					},{
						value: 5,
						label: "内部",
					}, 
				],
				activateOptions: [{
						value: 0,
						label: "草稿",
					},{
						value: 1,
						label: "办理中",
					}
				],
				sortFormat: {
					prop:'create_time',
					order:'descending'
				} 
			}
		},
		components: {
			revOrgManage,
			AddOrUpdate,
			detailsShow,
			issue,
			showRecord
		},
		created () {
			this.loginUserId = localStorage.getItem("user_id")
			this.getDataList()
		},
		methods: {
			deleteRow(id){
				var ids = id ? [id] : this.dataListSelections.map(item => {
					return item.id
				})
				this.$confirm(`此操作将永久删除该文件, 是否继续?`, '提示', {
					confirmButtonText: '确定',
					cancelButtonText: '取消',
					type: 'warning'
				}).then(() => {
					let delRecord = `DELETE FROM receive_record where file_id in (${ids.join(',')})`
					this.db.deleteSql(delRecord).then((data) => {
						let delFile = `DELETE FROM receive_file where id in (${ids.join(',')})`
						this.db.deleteSql(delFile).then((data) => {
							this.getDataList()
						})
					})
				}).catch(e => e)
			},
			// 获取数据列表
			getDataList () {
				this.dataListLoading = true
				var sql =`SELECT t1.*,t2.name AS operator
							FROM receive_file t1 
							LEFT JOIN sys_user t2 ON t1.user_id = t2.id
							where t1.type = '${this.fileType}'
						`
				// sql += this.dataForm.unicode ? " and t1.unicode like '%" + this.dataForm.unicode + "%'": '';
				sql += this.dataForm.title ? " and t1.title like '%" + this.dataForm.title + "%'": '';
				sql += this.dataForm.receive_org ? " and t1.receive_org like '%" + this.dataForm.receive_org + "%'": '';
				sql += this.dataForm.original_code ? " and t1.original_code like '%" + this.dataForm.original_code + "%'": '';
				sql += this.dataForm.code ? " and t1.code like '%" + this.dataForm.code + "%'": '';
				sql += this.dataForm.level ? " and t1.level = '" + this.dataForm.level + "'": '';
				sql += this.dataForm.is_activate + '' ? " and t1.is_activate = '" + this.dataForm.is_activate + "'": '';
				sql += this.dataForm.security_level ? " and t1.security_level = '" + this.dataForm.security_level + "'": '';
				sql += this.dataForm.pickDate != null && this.dataForm.pickDate.length > 0 ? " and t1.create_time >= '" + this.dataForm.pickDate[0] + "'": '';
				sql += this.dataForm.pickDate != null && this.dataForm.pickDate.length > 0 ? " and t1.create_time <= '" + this.dataForm.pickDate[1] + "'": '';
				sql += ' order by unicode desc '
				// console.log(sql);
				this.db.querySqlPage(sql, this.pageSize, this.pageNo).then(data => {
					// console.log(data)
					if (data) {
						this.dataList = data.rows
						this.totalPage = data.total
					} else {
						this.dataList = []
						this.totalPage = 0
					}
					this.dataListLoading = false
				})
			},
			showRecord(row){
				this.ReceiveShowRecordVisible = true
				this.$nextTick(() => {
					this.$refs.showRecord.getDataList(row.id)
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
			// 新增 / 修改
			addOrUpdateHandle (id) {
				this.addOrUpdateVisible = true
				this.$nextTick(() => {
					this.$refs.addOrUpdate.init(id, this.fileType)
				})
			},
			// 导出
			exportHandle(){
				var sql = `SELECT t1.*,t2.name AS operator ,
									CASE t1.level
									WHEN '1' THEN '特提'
									WHEN '2' THEN '特急'
									WHEN '3' THEN '加急'
									WHEN '4' THEN '平急'
									ELSE '其他' END as level_cn,
									CASE t1.security_level
									WHEN '1' THEN '绝密'
									WHEN '2' THEN '机密'
									WHEN '3' THEN '秘密'
									WHEN '4' THEN '明电'
									WHEN '5' THEN '内部'
									ELSE '其他' END as security_level_cn
							FROM receive_file t1 
							LEFT JOIN sys_user t2 ON t1.user_id = t2.id 
							where t1.type = '${this.fileType}'
						`
				sql += this.dataForm.unicode ? " and t1.unicode like '%" + this.dataForm.unicode + "%'": '';
				sql += this.dataForm.title ? " and t1.title like '%" + this.dataForm.title + "%'": '';
				sql += this.dataForm.receive_org ? " and t1.receive_org like '%" + this.dataForm.receive_org + "%'": '';
				sql += this.dataForm.original_code ? " and t1.original_code like '%" + this.dataForm.original_code + "%'": '';
				sql += this.dataForm.code ? " and t1.code like '%" + this.dataForm.code + "%'": '';
				sql += this.dataForm.level ? " and t1.level = '" + this.dataForm.level + "'": '';
				sql += this.dataForm.is_activate ? " and t1.is_activate = '" + this.dataForm.is_activate + "'": '';
				sql += this.dataForm.security_level ? " and t1.security_level = '" + this.dataForm.security_level + "'": '';
				sql += this.dataForm.pickDate != null && this.dataForm.pickDate.length > 0 ? " and t1.create_time >= '" + this.dataForm.pickDate[0] + "'": '';
				sql += this.dataForm.pickDate != null && this.dataForm.pickDate.length > 0 ? " and t1.create_time <= '" + this.dataForm.pickDate[1] + "'": '';
				sql += `order by create_time desc`
				this.db.querySqlExcel(sql).then(data => {
					if (data) {
						const tHeader = ['收发文编号', '标题','来电单位','发文日期','等级','密级','原电编号','发方编号','页数', '备注','操作员'];
						const filterVal = ['unicode', 'title', 'receive_org', 'create_time', 'level_cn', 'security_level_cn','original_code', 'code', 'page_num', 'remark', 'operator'];
						const d2 = formatJson(filterVal, data);
						var time = format(new Date(), "yyyyMMddHHmmss");
						export_json_to_excel(tHeader, d2, '和材料发' + time);
					} else {
						this.dataList = []
						this.totalPage = 0
					}
					this.dataListLoading = false
				})
			},
			// 详情
			detailsHandle (id) {
				this.detailsVisible = true
				this.$nextTick(() => {
					this.$refs.details.init(id)
				})
			},
			issueHandle(id, title, receive_org, code){
				this.issueVisible = true
				this.$nextTick(() => {
					this.$refs.issue.init(id, title, receive_org, code)
				})
			},
			// ----------以下为导入Excel数据功能--------------
			// 文件选择回调
			onChange(file, fileList) {
				// console.log(fileList);
				this.fileData = file; // 保存当前选择文件
				this.readExcel(); // 调用读取数据的方法
			},
			// 读取数据
			readExcel(e) {
				new Promise(resolve => {
					let that = this;
					const fileReader = new FileReader();
					const files = that.fileData;
					if (!files) {
						//如果没有文件
						return false;
					} else if (!/\.(xls|xlsx)$/.test(files.name.toLowerCase())) {
						this.$message.error("上传格式不正确，请上传xls或者xlsx格式");
						return false;
					}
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
					// 获取unicode
					this.db.getUnicode(this.simpSpell + this.$moment().format('YYYYMMDD')).then(data => {
						for (var i = 0; i < ws.length; i++) {
							let rowData = ws[i]
							if(rowData["标题"] && rowData["标题"] != '' && rowData["标题"] != null){
								let nowDate = this.getNowFormatDate();
								let level = rowData["等级"] == '特提' ? 1 : 
												(rowData["等级"] == '特急' ? 2 : 
													(rowData["等级"] == '加急' ? 3 : 4))
													
								let security_level = rowData["密级"] == '绝密' ? 1 : 
														(rowData["密级"] == '机密' ? 2 : 
															(rowData["密级"] == '秘密' ? 3 : 
																(rowData["密级"] == '明电' ? 4 : 5)))
								rowData['rowData'] = nowDate
								rowData['level'] = level
								rowData['security_level'] = security_level

								var pre = data.substring(0, data.length - 4)
								var index = parseInt(data.substring(data.length - 4, data.length)) + i
        						var unicode = pre + PrefixZero(index, 4)
								var sql = `insert into receive_file ('unicode', 'type','receive_org','level','security_level','original_code','code','title','page_num','remark','user_id','create_time') values ( 
									'${unicode}','${this.fileType}','${rowData["来电单位"]}',
									'${level}','${security_level}','${rowData["原电编号"]}',
									'${rowData["发方编号"]}','${rowData["标题"]}','${rowData["页数"]}','${rowData["备注"]}','${localStorage.getItem("user_id")}','${nowDate}')`;
								this.db.insertOne(sql)
							}
						}
					})
					this.$message({
						message: '导入成功',
						type: 'success',
						duration: 1000,
						onClose: () => {
							this.getDataList()
						}
					})
				})
			},
			sleep(callback, time) {
				if (typeof callback == "function") {
					setTimeout(callback, time);
				}
			},
			activityHandle(id){
				this.$confirm(`确定对该条记录进行办理操作吗?`, '提示', {
					confirmButtonText: '确定',
					cancelButtonText: '取消',
					type: 'warning'
				}).then(() => {
					let sql = `update receive_file set 'is_activate' = '1' where id = '${id}';`
					this.db.insertOne(sql).then(result => {
						if (result){
							this.getDataList()
							this.$message({
								message: '操作成功',
								type: 'success',
								duration: 500
							})
						}else {
							this.$message.error('操作失败，请重试或联系管理员！')
						}
					})
				}).catch(e => e)
			},
			showOrgManage(id){
				this.revOrgManageVisible = true
				this.$nextTick(() => {
					this.$refs.revOrgManage.getDataList(id)
				})
			},
		}
	}
</script>