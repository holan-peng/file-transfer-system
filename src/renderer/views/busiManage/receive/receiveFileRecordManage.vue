<template>
	<div style="padding: 15px;" class="mod-config">
		<el-form :inline="true" :model="dataForm" ref="dataForm" @keyup.enter.native="getDataList()">
			<el-form-item prop="title">
				<el-input v-model="dataForm.title" placeholder="标题(内容标号)" clearable></el-input>
			</el-form-item>
			<el-form-item prop="org_name">
				<!-- <el-input v-model="dataForm.org_name" placeholder="收电单位" clearable></el-input> -->
				<el-input v-model="dataForm.org_name" disabled placeholder="收电单位">
					<el-button slot="append" icon="el-icon-search" @click="showOrgList()" />
					<el-button slot="append" icon="el-icon-delete" @click="clearSelectOrgList()" />
				</el-input>
			</el-form-item>
			<el-form-item prop="idcard">
				<el-input v-model="dataForm.idcard" placeholder="身份证号" clearable ></el-input>
			</el-form-item>
			<el-form-item prop="name">
				<el-input v-model="dataForm.name" placeholder="姓名" clearable ></el-input>
			</el-form-item>
			<!-- <el-form-item prop="name">
				<el-select v-model="dataForm.is_send" placeholder="是否办理" clearable>
					<el-option
						v-for="item in sendOptions"
						:key="item.value"
						:label="item.label"
						:value="item.value"
					></el-option>
				</el-select>
			</el-form-item> -->
			<el-form-item prop="file_type">
				<el-select v-model="dataForm.file_type" placeholder="文件类型" clearable>
					<el-option
						v-for="item in fileTypeOptions"
						:key="item.value"
						:label="item.label"
						:value="item.value"
					></el-option>
				</el-select>
			</el-form-item>
			<el-form-item prop="dateRegin">
				<el-date-picker
					v-model="dataForm.dateRegin"
					type="datetimerange"
					align="right"
					start-placeholder="开始日期"
					end-placeholder="结束日期"
					:default-time="['00:00:00', '23:59:59']">
				</el-date-picker>
			</el-form-item>
			<el-form-item>
				<el-button type="primary" icon="el-icon-zoom-in" @click="readIdCard()">读取身份证</el-button>
				<el-button type="primary" icon="el-icon-download" @click="exportHandle()">导出</el-button>
				<el-button type="primary" icon="el-icon-search" @click="getDataList()">查询</el-button>
				<el-button @click="resetForm('dataForm')">重置</el-button>
				<!-- <el-button type="primary" icon="el-icon-document-copy" @click="dealHandle(1)" :disabled="dataListSelections.length <= 0">批量办理</el-button>
				<el-button type="primary" icon="el-icon-collection" @click="archiveHandle(2)" :disabled="dataListSelections.length <= 0">批量存档</el-button>
				<el-button type="danger" icon="el-icon-delete" @click="deleteHandle(3)" :disabled="dataListSelections.length <= 0">批量删除</el-button> -->
			</el-form-item>
		</el-form>
		<el-table
			:data="dataList"
			row-key="id"
			v-loading="dataListLoading"
			border
			style="width: 100%;"
			:default-sort = "sortFormat"
			@selection-change="selectionChangeHandle"
		>
			<!-- <el-table-column type="selection" header-align="center" align="center" width="50"></el-table-column> -->
			<el-table-column prop="unicode" header-align="center" align="center" label="收报编号"  width="200">
				<template slot-scope="scope">
					<a @click="showRecord(scope.row)" style="color:#409EFF;cursor:pointer">{{scope.row.unicode}}</a>
				</template>
			</el-table-column>
			<el-table-column header-align="center" align="center" label="办理进度"  width="200">
				<template slot-scope="scope">
					<span>{{(scope.row.isSendNum ? scope.row.isSendNum : 0)}}/{{scope.row.total}}</span>
					<el-progress :color="customColorMethod" :text-inside="true" :stroke-width="20" 
						:percentage="parseInt((scope.row.isSendNum ? scope.row.isSendNum : 0)*100/scope.row.total)"></el-progress>
				</template>
			</el-table-column>
			<el-table-column prop="type" header-align="center" align="center" label="收文类型"  width="120">
				<template slot-scope="scope">
					<span v-if="scope.row.type == '1'" type="success">和机明收</span>
					<span v-else-if="scope.row.type == '2'" type="danger">和机密收</span>
					<span v-else-if="scope.row.type == '3'" type="warning">和党政收</span>
					<span v-else-if="scope.row.type == '4'" type="info">和材料收</span>
					<span v-else-if="scope.row.type == '-1'" type="success">和机明发</span>
					<span v-else-if="scope.row.type == '-2'" type="danger">和机密发</span>
					<span v-else-if="scope.row.type == '-3'" type="warning">和党政发</span>
					<span v-else-if="scope.row.type == '-4'" type="info">和材料发</span>
					<span v-else>-</span>
				</template>
			</el-table-column>
			<!-- <el-table-column prop="unicode" header-align="center" align="center" show-overflow-tooltip label="收发文编号" width="200" >
				<template slot-scope="scope">
					<a @click="showRecord(scope.row)" style="color:#409EFF;cursor:pointer">{{scope.row.unicode}}</a>
				</template>
			</el-table-column> -->
			<!-- <el-table-column prop="orgName" header-align="center" align="center" label="收电单位"  width="120"></el-table-column> -->
			<!-- <el-table-column prop="sign_username" header-align="center" align="center" label="签收人"  width="120"></el-table-column> -->
			<!-- <el-table-column prop="userName" header-align="center" align="center" label="机要员"  width="120"></el-table-column> -->
			<!-- <el-table-column prop="unicode" header-align="center" align="center" label="收文编号"  width="200"></el-table-column> -->
			<el-table-column prop="title" header-align="center" align="center" label="标题"  width="200">
				<template slot-scope="scope">
					<el-popover trigger="hover" placement="top">
					<p>收发编号: {{ scope.row.unicode }}</p>
					<!-- <p>收发编号: {{ scope.row.flow_code }}</p> -->
					<p>来电单位: {{ scope.row.receive_org }}</p>
					<p>收文日期: {{ scope.row.create_time }}</p>
					<p>原电编号: {{ scope.row.original_code }}</p>
					<p>发方编号: {{ scope.row.code }}</p>
					<p>页数: {{ scope.row.page_num }}</p>
					<p>等级: {{ scope.row.level_cn }}</p>
					<p>密级: {{ scope.row.security_level_cn }}</p>
					<!-- <p>等级: {{ scope.row.level }}</p> -->
					<div slot="reference" class="name-wrapper">
						<span>{{ scope.row.title }}</span>
					</div>
					</el-popover>
				</template>
			</el-table-column>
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
					<span v-else>-</span>
				</template>
			</el-table-column>
			<!-- <el-table-column prop="is_send" header-align="center" align="center" label="是否办理" width="80">
				<template slot-scope="scope">
					<el-tag v-if="scope.row.is_send == '0'" size="small" type="warning">否</el-tag>
					<el-tag v-if="scope.row.is_send == '1'" size="small" type="primary">是</el-tag>
				</template>
			</el-table-column> -->
			<!-- <el-table-column prop="is_repel" header-align="center" align="center" label="是否清退" width="80">
				<template slot-scope="scope">
					<el-tag v-if="scope.row.is_repel == '0'" size="small" type="warning">否</el-tag>
					<el-tag v-if="scope.row.is_repel == '1'" size="small" type="primary">是</el-tag>
				</template>
			</el-table-column>
			<el-table-column prop="is_archive" header-align="center" align="center" label="是否存档" width="80">
				<template slot-scope="scope">
					<el-popover trigger="hover" placement="top">
					<p>说明: {{ scope.row.archive_report}}</p>
					<div slot="reference" class="name-wrapper">
						<el-tag v-if="scope.row.is_archive == '0'" size="small" type="warning">否</el-tag>
						<el-tag v-if="scope.row.is_archive == '1'" size="small" type="primary">是</el-tag>
					</div>
					</el-popover>
				</template>
			</el-table-column> -->
			<!-- <el-table-column prop="is_instructions" header-align="center" align="center" label="是否呈批" width="80">
				<template slot-scope="scope">
					<el-tag v-if="scope.row.is_instructions == '0'" size="small" type="warning">否</el-tag>
					<el-tag v-else-if="scope.row.is_instructions == '1'" size="small" type="primary">是</el-tag>
					<el-tag v-else size="small" type="primary">-</el-tag>
				</template>
			</el-table-column> -->
			<el-table-column prop="remark" header-align="center" align="center" show-overflow-tooltip label="备注" width="180"></el-table-column>
			<el-table-column prop="operator" header-align="center" align="center" label="操作员" width="160"></el-table-column>
			<el-table-column prop="create_time" header-align="center" align="center" label="登记时间" width="160"></el-table-column>
			<el-table-column fixed="right" header-align="center" align="center" width="100" label="操作">
				<template slot-scope="scope">
					<!-- <el-button type="text" size="small" icon="el-icon-document" @click="detailsHandle(scope.row.file_id, scope.row.id)">详情</el-button> -->
					<el-button type="text" size="small" icon="el-icon-share" @click="showRecord(scope.row)">办理</el-button>
					<!-- <el-button type="text" size="small" icon="el-icon-scissors" @click="dealHandle(2, scope.row)" :disabled="scope.row.is_send == 0 || scope.row.is_repel == 1">清退</el-button>
					<el-button type="text" size="small" icon="el-icon-collection" @click="archiveHandle(scope.row)" :disabled="scope.row.is_send == 0 || scope.row.is_archive == 1">存档</el-button> -->
					<!-- <el-button type="text" v-if="scope.row.type == '3' || scope.row.type == '-3'" size="small" icon="el-icon-coordinate" @click="dealHandle(4, scope.row)"  :disabled="scope.row.inst_time != null && scope.row.inst_time != ''">呈批</el-button> -->
					<!-- <el-button type="text" size="small" icon="el-icon-delete" @click="deleteHandle(scope.row.id)">删除</el-button> -->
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
		<!-- 弹窗, 新增 / 修改 -->
		<add-or-update v-if="addOrUpdateVisible" ref="addOrUpdate" @refreshDataList="getDataList"></add-or-update>
		<issue v-if="issueVisible" ref="issue" @refreshDataList="getDataList"></issue>
		<archive v-if="archiveVisible" ref="archive" @refreshDataList="getDataList"></archive>
		<details-show v-if="detailsVisible" ref="details" @refreshDataList="getDataList"></details-show>
		<show-record v-if="ReceiveShowRecordVisible" ref="showRecord" @refreshDataList="getDataList"></show-record>
		<chooseBusiUser v-if="chooseBusiUserShow" ref="chooseBusiUser" @chooseBusiUserCallback="chooseBusiUserCallback">
		</chooseBusiUser>
		<orgDialog ref="orgDialog" :orgDialogShow="orgDialogShow" @backOrgResult="backOrgResult"
			:defaultOrgIds="checkOrgIdList" @changeOrgDialogShow="changeOrgDialogShow" />
	</div>
</template>

<script>
	import AddOrUpdate from './receiveFileManageAddOrUpdate'
	import issue from './receiveFileIssue'
	import archive from './receiveFileRecordArchive'
	import detailsShow from './receiveFileManageDetails'
	import showRecord from './receiveShowRecord'
	import { export_json_to_excel } from '../../../utils/Export2Excel'
	import {formatJson} from '../../../utils/utils'
	import { format } from "date-fns";
	import chooseBusiUser from './chooseBusiUser'
	import orgDialog from './orgDialog'
	export default {
		data () {
			return {
				checkOrgIdList: [],
				checkOrgNameList: [],
				orgDialogShow: false,
				chooseBusiUserShow: false,
				dataForm: {
					file_type: '',
					idcard: '',
					name:'',
					title: '',
					type: '',
					level: '',
					security_level: '',
					org_name: '',
					orgRecord: '',
					dateRegin: [],
				},
				dataList: [],
				pageNo: 1,
				pageSize: 10,
				totalPage: 0,
				dataListLoading: false,
				dataListSelections: [],
				addOrUpdateVisible: false,
				issueVisible: false,
				archiveVisible: false,
				detailsVisible: false,
				ReceiveShowRecordVisible: false,
				sendOptions: [
					{
						value: '1',
						label: "是",
					},{
						value: '0',
						label: "否",
					}
				],
				fileTypeOptions: [{
						value: 1,
						label: "和机明收",
					},{
						value: 2,
						label: "和机密收",
					},{
						value: 3,
						label: "和党政收",
					},{
						value: 4,
						label: "和材料收",
					},{
						value: -1,
						label: "和机明发",
					},{
						value: -2,
						label: "和机密发",
					},{
						value: -3,
						label: "和党政发",
					},{
						value: -4,
						label: "和材料发",
					},
				],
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
					},  {
						value: 4,
						label: "明电",
					},{
						value: 5,
						label: "内部",
					}
				],
				sortFormat: {
					prop:'create_time',
					order:'descending'
				} 
			}
		},
		components: {
			chooseBusiUser,
			orgDialog,
			AddOrUpdate,
			detailsShow,
			issue,
			archive,
			showRecord
		},
		created () {
			this.getDataList()
		},
		methods: {
			onChooseBusiUserShow() {
				this.chooseBusiUserShow = true
				this.$nextTick(() => {
					this.$refs.chooseBusiUser.init()
				})
			},
			chooseBusiUserCallback(busiInfo) {
				this.chooseBusiUserShow = false
				this.dataForm.org_name = busiInfo.inputValues
				this.dataForm.orgRecord = busiInfo.values
				this.checkOrgIdList = busiInfo.values
			},
			// 打开机构选择POP框
			showOrgList() {
				this.orgDialogShow = true
				this.$refs.orgDialog.init(this.checkOrgIdList, this.dataForm.id > 0)
			},
			// 清除
			clearSelectOrgList() {
				this.dataForm.org_name = ''
				this.checkOrgIdList = []
			},
			changeOrgDialogShow(orgDialogShow) {
				this.orgDialogShow = orgDialogShow
			},
			backOrgResult(orgIds, orgNames) {
				this.dataForm.org_name = orgNames[0]
				this.checkOrgIdList = orgIds[0]
			},
			customColorMethod(percentage) {
				if (percentage < 30) {
				return '#909399';
				} else if (percentage < 70) {
				return '#e6a23c';
				} else {
				return '#67c23a';
				}
			},
			showRecord (row) {
				// console.log(row);
				this.ReceiveShowRecordVisible = true
				this.$nextTick(() => {
					this.$refs.showRecord.init(row.file_id, row.type)
				})
			},
			// 详情
			detailsHandle (fileId, recordId) {
				this.detailsVisible = true
				this.$nextTick(() => {
					this.$refs.details.init(fileId, recordId)
				})
			},
			// 获取数据列表
			getDataList () {
				this.dataListLoading = true
				// if(this.dataForm.dateRegin && this.dataForm.dateRegin.length == 0){
				// 	this.dataForm.dateRegin.push(this.$moment().subtract('days', 7).format('YYYY-MM-DD HH:mm:ss'))
				// 	this.dataForm.dateRegin.push(this.$moment().format('YYYY-MM-DD HH:mm:ss'))
				// }
				var sql = `SELECT t5.*,t1.* ,t2.name as orgName,t3.name userName,t3.id_card, t4.name as operator,t6.total,t6.isSendNum,
									CASE t5.level
									WHEN '1' THEN '特提'
									WHEN '2' THEN '特急'
									WHEN '3' THEN '加急'
									WHEN '4' THEN '平急'
									ELSE '其他' END as level_cn,
									CASE t5.security_level
									WHEN '1' THEN '绝密'
									WHEN '2' THEN '机密'
									WHEN '3' THEN '秘密'
									WHEN '4' THEN '明电'
									WHEN '5' THEN '内部'
									ELSE '其他' END as security_level_cn
							FROM receive_record t1 
							LEFT JOIN busi_org t2 on t1.busi_org_id = t2.id
							LEFT JOIN busi_user t3 on t1.busi_user_id = t3.id
							LEFT JOIN sys_user t4 on t1.user_id = t4.id
							LEFT JOIN receive_file t5 on t1.file_id = t5.id
							LEFT JOIN (
								select a.id,a.cc as total,b.cc as isSendNum from (select rf.id, rf.title, count(*) as cc from receive_file rf  left join receive_record rr2 on rf.id = rr2.file_id GROUP  by rf.id,rf.title
								)a left join (select rf.id, rf.title, count(*) as cc from receive_file rf  left join receive_record rr2 on rf.id = rr2.file_id where rr2.is_send in ('1', '4', '5') GROUP  by rf.id,rf.title
								)b on a.id = b.id
							)t6 on t1.file_id = t6.id
							where 1=1 and is_activate = '1' `
				sql += this.dataForm.title ? " and t5.title like '%" + this.dataForm.title + "%'": '';
				sql += this.dataForm.org_name ? " and t2.name like '%" + this.dataForm.org_name + "%'": '';
				sql += this.dataForm.idcard ? " and t3.id_card like '%" + this.dataForm.idcard + "%'": '';
				sql += this.dataForm.name ? " and t3.name like '%" + this.dataForm.name + "%'": '';
				sql += this.dataForm.is_send ? " and t1.is_send = " + this.dataForm.is_send : '';
				sql += this.dataForm.file_type ? " and t5.type = " + this.dataForm.file_type : '';
				sql += this.dataForm.dateRegin != null && this.dataForm.dateRegin.length > 0 ? " and t1.create_time >= '" + this.$moment(this.dataForm.dateRegin[0]).format('YYYY-MM-DD HH:mm:ss') + "'": '';
				sql += this.dataForm.dateRegin != null && this.dataForm.dateRegin.length > 0 ? " and t1.create_time <= '" + this.$moment(this.dataForm.dateRegin[1]).format('YYYY-MM-DD HH:mm:ss') + "'": '';
				sql += ` group by t5.id order by t1.create_time desc`
				console.log(sql)
				this.db.querySqlPage(sql, this.pageSize, this.pageNo).then(data => {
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
			resetForm(formName) {
				this.$nextTick(()=>{
                    this.$refs[formName].resetFields();
                })
			},
			readIdCard(){
				const loading = this.$loading({
					lock: true,
					text: 'Loading',
					spinner: 'el-icon-loading',
					background: 'rgba(0, 0, 0, 0.7)'
				});
				this.$http.post('http://127.0.0.1:18889/api/connect').then(response => {
					if(response.status != 200){
						this.$message.error(`读卡器连接失败，请检查端口或读卡程序是否启动：${response.statusText}`)
					}else {
						this.$http.post('http://127.0.0.1:18889/api/readCard').then(response => {
							if(response.status != 200){
								this.$message.error(`读卡失败：${response.statusText}`)
							}else {
								let resBody = response.body
								if(resBody.resultFlag != 0){
									this.$message.error(`读卡失败：${resBody.errorMsg}`)
								}else {
									let idcard = resBody.resultContent
									this.dataForm.idcard = idcard.certNumber
									this.dataForm.name  = idcard.partyName
									// this.getDataList()
								}
							}
						}, response => {
							// console.log(response);     
						});
						loading.close();
					}
				}, response => {
					// console.log(response);
					loading.close();
					this.$message.error(`身份证读卡器连接失败`)
				})
			},
			// 导出
			exportHandle(){
				this.dataListLoading = true
				if(this.dataForm.dateRegin && this.dataForm.dateRegin.length == 0){
					this.dataForm.dateRegin.push(this.$moment().subtract('days', 7).format('YYYY-MM-DD HH:mm:ss'))
					this.dataForm.dateRegin.push(this.$moment().format('YYYY-MM-DD HH:mm:ss'))
				}
				var sql = `SELECT t5.*,t1.* ,t2.name as orgName,t3.name userName,t3.id_card, t4.name as operator,
									CASE t5.level
									WHEN '1' THEN '特提'
									WHEN '2' THEN '特急'
									WHEN '3' THEN '加急'
									WHEN '4' THEN '平急'
									ELSE '其他' END as level_cn,
									CASE t1.is_send
									WHEN '1' THEN '是'
									ELSE '否' END as is_send_cn,

									CASE t1.is_repel
									WHEN '1' THEN '是'
									ELSE '否' END as is_repel_cn,

									CASE t1.is_archive
									WHEN '1' THEN '是'
									ELSE '否' END as is_archive_cn,
									  
									CASE t5.security_level
									WHEN '1' THEN '绝密'
									WHEN '2' THEN '机密'
									WHEN '3' THEN '秘密'
									WHEN '4' THEN '明电'
									WHEN '5' THEN '内部'
									ELSE '其他' END as security_level_cn,
									CASE t5.type
									WHEN '1' THEN '和机明收'
									WHEN '2' THEN '和机密收'
									WHEN '3' THEN '和党政收'
									WHEN '4' THEN '和材料收'
									WHEN '-1' THEN '和机明发'
									WHEN '-2' THEN '和机密发'
									WHEN '-3' THEN '和党政发'
									WHEN '-4' THEN '和材料发'
									ELSE '-' END as type_cn
							FROM receive_record t1 
							LEFT JOIN busi_org t2 on t1.busi_org_id = t2.id
							LEFT JOIN busi_user t3 on t1.busi_user_id = t3.id
							LEFT JOIN sys_user t4 on t1.user_id = t4.id
							LEFT JOIN receive_file t5 on t1.file_id = t5.id
							where 1=1 and is_activate = '1' `
				sql += this.dataForm.title ? " and t5.title like '%" + this.dataForm.title + "%'": '';
				sql += this.dataForm.org_name ? " and t2.name like '%" + this.dataForm.org_name + "%'": '';
				sql += this.dataForm.idcard ? " and t3.id_card like '%" + this.dataForm.idcard + "%'": '';
				sql += this.dataForm.is_send ? " and t1.is_send = " + this.dataForm.is_send : '';
				sql += this.dataForm.file_type ? " and t5.type = " + this.dataForm.file_type : '';
				sql += this.dataForm.dateRegin != null && this.dataForm.dateRegin.length > 0 ? " and t1.create_time >= '" + this.$moment(this.dataForm.dateRegin[0]).format('YYYY-MM-DD HH:mm:ss') + "'": '';
				sql += this.dataForm.dateRegin != null && this.dataForm.dateRegin.length > 0 ? " and t1.create_time <= '" + this.$moment(this.dataForm.dateRegin[1]).format('YYYY-MM-DD HH:mm:ss') + "'": '';
				sql += ` order by t1.is_send asc,t1.create_time desc`
				// console.log(sql);
				this.db.querySqlExcel(sql).then(data => {
					if (data) {
						const tHeader = ['收报编号', '收发文类型','收电单位','签收人','文件标题','原电编号','发方编号','等级','密级',
							'操作员','录入时间','办理状态','清退状态','存档状态','签收时间','清退时间','存档时间']; 
						const filterVal = ['unicode', 'type_cn', 'orgName', 'sign_username', 'title', 'original_code', 'code', 'level_cn', 'security_level_cn',
							 'operator','create_time','is_send_cn','is_repel_cn','is_archive_cn','sign_time','deal_time','archive_time'];
						const d2 = formatJson(filterVal, data);
						var time = format(new Date(), "yyyyMMddHHmmss");
						export_json_to_excel(tHeader, d2, '文件办理' + time);
					} else {
						this.dataList = []
						this.totalPage = 0
					}
					this.dataListLoading = false
				})
			},
		}
	}
</script>