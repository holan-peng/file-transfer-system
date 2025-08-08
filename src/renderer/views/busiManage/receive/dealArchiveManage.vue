<template>
	<div style="padding: 15px;" class="mod-config">
		<el-form :inline="true" :model="dataForm" ref="dataForm" @keyup.enter.native="getDataList()">
			<el-form-item prop="title">
				<el-input v-model="dataForm.title" placeholder="标题(内容标号)" clearable></el-input>
			</el-form-item>
			<el-form-item prop="org_name">
				<el-input v-model="dataForm.org_name" placeholder="收电单位" clearable></el-input>
			</el-form-item>
			<el-form-item prop="idcard">
				<el-input v-model="dataForm.idcard" placeholder="身份证号" clearable></el-input>
			</el-form-item>
			<el-form-item prop="name">
				<el-input v-model="dataForm.name" placeholder="姓名" clearable></el-input>
			</el-form-item>
			<el-form-item prop="file_type">
				<el-select v-model="dataForm.file_type" placeholder="文件类型" clearable>
					<el-option v-for="item in fileTypeOptions" :key="item.value" :label="item.label"
						:value="item.value"></el-option>
				</el-select>
			</el-form-item>
			<el-form-item prop="dateRegin">
				<el-date-picker v-model="dataForm.dateRegin" type="datetimerange" align="right" start-placeholder="开始日期"
					end-placeholder="结束日期" :default-time="['00:00:00', '23:59:59']">
				</el-date-picker>
			</el-form-item>
			<el-form-item>
				<el-button type="primary" icon="el-icon-zoom-in" @click="readIdCard()">读取身份证</el-button>
				<el-button type="primary" icon="el-icon-download" @click="exportHandle()">导出</el-button>
				<el-button type="primary" icon="el-icon-search" @click="getDataList()">查询</el-button>
				<el-button @click="resetForm('dataForm')">重置</el-button>
			</el-form-item>
		</el-form>
		<el-table :data="dataList" row-key="id" v-loading="dataListLoading" border style="width: 100%;"
			:default-sort="sortFormat" @selection-change="selectionChangeHandle">
			<!-- <el-table-column type="selection" header-align="center" align="center" width="50"></el-table-column> -->
			<el-table-column prop="unicode" header-align="center" align="center" label="收报编号" width="200">
				<template slot-scope="scope">
					<a @click="showRecord(scope.row)" style="color:#409EFF;cursor:pointer">{{ scope.row.unicode }}</a>
				</template>
			</el-table-column>
			<el-table-column header-align="center" align="center" label="领取进度" width="200">
				<template slot-scope="scope">
					<span>{{ (scope.row.isSendNum ? scope.row.isSendNum : 0) }}/{{ scope.row.total }}</span>
					<el-progress :color="customColorMethod" :text-inside="true" :stroke-width="20"
						:percentage="parseInt((scope.row.isSendNum ? scope.row.isSendNum : 0) * 100 / scope.row.total)"></el-progress>
				</template>
			</el-table-column>
			<el-table-column prop="type" header-align="center" align="center" label="收文类型" width="120">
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
			<el-table-column prop="orgName" header-align="center" align="center" label="收电单位" width="120"></el-table-column>
			<!-- <el-table-column prop="unicode" header-align="center" align="center" show-overflow-tooltip label="收发文编号" width="200" fixed>
				<template slot-scope="scope">
					<a @click="showRecord(scope.row)" style="color:#409EFF;cursor:pointer">{{scope.row.unicode}}</a>
				</template>
			</el-table-column> -->
			<el-table-column prop="sign_username" header-align="center" align="center" label="签收人"
				width="120"></el-table-column>
			<!-- <el-table-column prop="userName" header-align="center" align="center" label="机要员"  width="120"></el-table-column> -->
			<!-- <el-table-column prop="unicode" header-align="center" align="center" label="收文编号"  width="200"></el-table-column> -->
			<el-table-column prop="title" header-align="center" align="center" label="标题" width="200">
				<template slot-scope="scope">
					<el-popover trigger="hover" placement="top">
						<p>收文编号: {{ scope.row.unicode }}</p>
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
			<el-table-column prop="level" header-align="center" align="center" label="等级" width="80" sortable>
				<template slot-scope="scope">
					<el-tag v-if="scope.row.level == '1'" type="danger">特提</el-tag>
					<el-tag v-else-if="scope.row.level == '2'" type="warning">特急</el-tag>
					<el-tag v-else-if="scope.row.level == '3'" type="info">加急</el-tag>
					<el-tag v-else-if="scope.row.level == '4'" type="success">平急</el-tag>
				</template>
			</el-table-column>
			<el-table-column prop="security_level" header-align="center" align="center" label="密级" width="80" sortable>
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
					<el-tag v-if="scope.row.is_archive == '0'" size="small" type="warning">否</el-tag>
					<el-tag v-if="scope.row.is_archive == '1'" size="small" type="primary">是</el-tag>
				</template>
			</el-table-column> -->
			<el-table-column prop="remark" header-align="center" align="center" show-overflow-tooltip label="备注"
				width="180"></el-table-column>
			<el-table-column prop="operator" header-align="center" align="center" label="操作员" width="120"></el-table-column>
			<el-table-column prop="create_time" header-align="center" align="center" label="登记时间"
				width="160"></el-table-column>
			<el-table-column fixed="right" header-align="center" align="center" width="300" label="操作">
				<template slot-scope="scope">
					<el-button type="text" size="small" icon="el-icon-scissors"
						@click="showRecord(scope.row)">清退/存档</el-button>
					<!-- <el-button type="text" size="small" icon="el-icon-collection" @click="showRecord(scope.row)">存档</el-button> -->
				</template>
			</el-table-column>
		</el-table>
		<el-pagination @size-change="sizeChangeHandle" @current-change="currentChangeHandle" :current-page="pageNo"
			:page-sizes="[10, 20, 50, 100]" :page-size="pageSize" :total="totalPage"
			layout="total, sizes, prev, pager, next, jumper"></el-pagination>
		<!-- 弹窗, 新增 / 修改 -->
		<add-or-update v-if="addOrUpdateVisible" ref="addOrUpdate" @refreshDataList="getDataList"></add-or-update>
		<issue v-if="issueVisible" ref="issue" @refreshDataList="getDataList"></issue>
		<archive v-if="archiveVisible" ref="archive" @refreshDataList="getDataList"></archive>
		<details-show v-if="detailsVisible" ref="details" @refreshDataList="getDataList"></details-show>
		<dealShowRecord v-if="dealShowRecordVisible" ref="dealShowRecord" @refreshDataList="getDataList"></dealShowRecord>
	</div>
</template>

<script>
import AddOrUpdate from './receiveFileManageAddOrUpdate'
import issue from './receiveFileIssue'
import archive from './receiveFileRecordArchive'
import detailsShow from './receiveFileManageDetails'
import { export_json_to_excel } from '../../../utils/Export2Excel'
import { formatJson } from '../../../utils/utils'
import dealShowRecord from './dealShowRecord'
import { format } from "date-fns";
export default {
	data() {
		return {
			dataForm: {
				file_type: '',
				idcard: '',
				name: '',
				title: '',
				type: '',
				level: '',
				security_level: '',
				org_name: '',
				dateRegin: [],
				is_repel: '',
				is_archive: '',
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
			dealShowRecordVisible: false,
			sendOptions: [
				{
					value: '1',
					label: "是",
				}, {
					value: '0',
					label: "否",
				}
			],
			fileTypeOptions: [{
				value: 1,
				label: "和机明收",
			}, {
				value: 2,
				label: "和机密收",
			}, {
				value: 3,
				label: "和党政收",
			}, {
				value: 4,
				label: "和材料收",
			}, {
				value: -1,
				label: "和机明发",
			}, {
				value: -2,
				label: "和机密发",
			}, {
				value: -3,
				label: "和党政发",
			}, {
				value: -4,
				label: "和材料发",
			},
			],
			levelOptions: [{
				value: 1,
				label: "特提",
			}, {
				value: 2,
				label: "特急",
			}, {
				value: 3,
				label: "加急",
			}, {
				value: 4,
				label: "平急",
			},
			],
			sortFormat: {
				prop: 'create_time',
				order: 'descending'
			}
		}
	},
	components: {
		AddOrUpdate,
		detailsShow,
		issue,
		archive,
		dealShowRecord
	},
	created() {
		this.getDataList()
	},
	methods: {
		customColorMethod(percentage) {
			if (percentage < 30) {
				return '#909399';
			} else if (percentage < 70) {
				return '#e6a23c';
			} else {
				return '#67c23a';
			}
		},
		showRecord(row) {
			// console.log(row);
			this.dealShowRecordVisible = true
			this.$nextTick(() => {
				this.$refs.dealShowRecord.init(row.file_id, row.type)
			})
		},
		// 获取数据列表
		getDataList() {
			this.dataListLoading = true
			// if (this.dataForm.dateRegin && this.dataForm.dateRegin.length == 0) {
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
							left join (select a.id,a.cc as total,b.cc as isSendNum from (select rf.id, rf.title, count(*) as cc from receive_file rf  left join receive_record rr2 on rf.id = rr2.file_id GROUP  by rf.id,rf.title
								)a left join (select rf.id, rf.title, count(*) as cc from receive_file rf  left join receive_record rr2 on rf.id = rr2.file_id where (rr2.is_repel = '1' or rr2.is_archive = '1') and rr2.is_send = '1' GROUP  by rf.id,rf.title
								)b on a.id = b.id)t6 on t1.file_id = t6.id
							where 1=1 and is_activate = '1' and is_send = '1' `
			sql += this.dataForm.title ? " and t5.title like '%" + this.dataForm.title + "%'" : '';
			sql += this.dataForm.name ? " and t3.name like '%" + this.dataForm.name + "%'" : '';
			sql += this.dataForm.idcard ? " and t3.id_card like '%" + this.dataForm.idcard + "%'" : '';
			sql += this.dataForm.is_send ? " and t1.is_send = " + this.dataForm.is_send : '';
			sql += this.dataForm.is_repel ? " and t1.is_repel = " + this.dataForm.is_repel : '';
			sql += this.dataForm.file_type ? " and t5.type = " + this.dataForm.file_type : '';
			sql += this.dataForm.is_archive ? " and t1.is_archive = " + this.dataForm.is_archive : '';
			sql += this.dataForm.dateRegin != null && this.dataForm.dateRegin.length > 0 ? " and t1.create_time >= '" + this.$moment(this.dataForm.dateRegin[0]).format('YYYY-MM-DD HH:mm:ss') + "'" : '';
			sql += this.dataForm.dateRegin != null && this.dataForm.dateRegin.length > 0 ? " and t1.create_time <= '" + this.$moment(this.dataForm.dateRegin[1]).format('YYYY-MM-DD HH:mm:ss') + "'" : '';
			sql += ` group by t5.id order by t1.is_send desc`
			// console.log(sql)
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
		sizeChangeHandle(val) {
			this.pageSize = val
			this.pageNo = 1
			this.getDataList()
		},
		// 当前页
		currentChangeHandle(val) {
			this.pageNo = val
			this.getDataList()
		},
		// 多选
		selectionChangeHandle(val) {
			this.dataListSelections = val
		},
		resetForm(formName) {
			this.$nextTick(() => {
				this.$refs[formName].resetFields();
			})
		},
		readIdCard() {
			const loading = this.$loading({
				lock: true,
				text: 'Loading',
				spinner: 'el-icon-loading',
				background: 'rgba(0, 0, 0, 0.7)'
			});
			// this.dataForm.idcard = '652901199210304037'
			// this.dataForm.name = '杨阳'
			// loading.close();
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
								this.dataForm.idcard = idcard.certNumber
								this.dataForm.name = idcard.partyName
								// this.getDataList()
							}
						}
					}, response => {
						console.log(response);
					});
					loading.close();
				}
			}, response => {
				console.log(response);
				loading.close();
				this.$message.error(`身份证读卡器连接失败`)
			})
		},
		dealHandle(action, row) {
			new Promise(resolve => {
				row.action = action
				resolve(row)
			}).then((row) => {
				this.$confirm(`<div style='align:center;'>
								<div>文件名称：<strong>${row.title}</strong></div>
								<div>${action == 2 ? '清退单位' : '存档单位'}：<strong>${row.orgName}</strong></div>
								<div>办理人员：<strong>${localStorage.getItem("name")}</strong></div>
							   </div>`, `${action == 2 ? '清退文件' : '存档文件'}`, {
					dangerouslyUseHTMLString: true,
					confirmButtonText: '确定',
					cancelButtonText: '取消',
					center: true,
					type: 'warning'
				}).then(() => {
					let sql = ``
					let nowDate = this.getNowFormatDate();
					let sysUserId = localStorage.getItem("user_id")
					let userIdcard = this.dataForm.idcard
					let name = this.dataForm.name
					if (row.action == 2) {
						// 清退
						sql = `update receive_record 
									set is_repel = '1' 
									,  deal_time = '${nowDate}' 
									, deal_idcard = '${userIdcard}' 
									, deal_username = '${name}' 
									, deal_user_id = '${sysUserId}'
									where id = '${row.id}'`
					} else if (row.action == 3) {
						console.log('存档开始');
						// 存档
						sql = `update receive_record 
									set is_archive = '1' 
									,  archive_time = '${nowDate}' 
									, archive_idcard = '${userIdcard}' 
									, archive_username = '${name}' 
									, archive_user_id = '${sysUserId}'
									where id = '${row.id}'`
					} else if (row.action == 4) {
						// 呈批
						sql = `update receive_record 
									set is_instructions = '1' 
									,  inst_time = '${nowDate}' 
									, inst_idcard = '${userIdcard}' 
									, inst_username = '${name}' 
									, inst_user_id = '${sysUserId}'
									where id = '${row.id}'`
					} else {
						this.$message.error(`操作代码【${row.action}】代码错误，请刷新页面！`)
					}
					// console.log(sql);
					this.db.updateSql(sql).then(result => {
						if (result) {
							this.$message.success('操作更新成功!')
							this.resetForm('dataForm')
							this.getDataList(this.file_id)
						}
					});
				}).catch(e => e)
			})
		},
		// 详情
		detailsHandle(fileId, recordId) {
			this.detailsVisible = true
			this.$nextTick(() => {
				this.$refs.details.init(fileId, recordId)
			})
		},
		// 导出
		exportHandle() {
			this.dataListLoading = true
			// if(this.dataForm.dateRegin && this.dataForm.dateRegin.length == 0){
			// 	this.dataForm.dateRegin.push(this.$moment().subtract('days', 7).format('YYYY-MM-DD HH:mm:ss'))
			// 	this.dataForm.dateRegin.push(this.$moment().format('YYYY-MM-DD HH:mm:ss'))
			// }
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
			sql += this.dataForm.title ? " and t5.title like '%" + this.dataForm.title + "%'" : '';
			sql += this.dataForm.org_name ? " and t2.name like '%" + this.dataForm.org_name + "%'" : '';
			sql += this.dataForm.idcard ? " and t3.id_card like '%" + this.dataForm.idcard + "%'" : '';
			sql += this.dataForm.name ? " and t3.name like '%" + this.dataForm.name + "%'" : '';
			sql += this.dataForm.is_send ? " and t1.is_send = " + this.dataForm.is_send : '';
			sql += this.dataForm.file_type ? " and t5.type = " + this.dataForm.file_type : '';
			sql += this.dataForm.dateRegin != null && this.dataForm.dateRegin.length > 0 ? " and t1.create_time >= '" + this.$moment(this.dataForm.dateRegin[0]).format('YYYY-MM-DD HH:mm:ss') + "'" : '';
			sql += this.dataForm.dateRegin != null && this.dataForm.dateRegin.length > 0 ? " and t1.create_time <= '" + this.$moment(this.dataForm.dateRegin[1]).format('YYYY-MM-DD HH:mm:ss') + "'" : '';
			sql += ` order by t1.is_send desc,t1.create_time desc`
			// console.log(sql);
			this.db.querySqlExcel(sql).then(data => {
				if (data) {
					const tHeader = ['收报编号', '收发文类型', '收电单位', '签收人', '文件标题', '原电编号', '发方编号', '等级', '密级',
						'操作员', '录入时间', '办理状态', '清退状态', '存档状态', '签收时间', '清退时间', '存档时间'];
					const filterVal = ['unicode', 'type_cn', 'orgName', 'sign_username', 'title', 'original_code', 'code', 'level_cn', 'security_level_cn',
						'operator', 'create_time', 'is_send_cn', 'is_repel_cn', 'is_archive_cn', 'sign_time', 'deal_time', 'archive_time'];
					const d2 = formatJson(filterVal, data);
					var time = format(new Date(), "yyyyMMddHHmmss");
					export_json_to_excel(tHeader, d2, '清退归档' + time);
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