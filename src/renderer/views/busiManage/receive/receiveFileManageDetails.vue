<template>
	<el-dialog
		:title=" '关于【' + dataForm.title +'】' + '的详情'"
		:close-on-click-modal="false"
		:visible.sync="visible">
			<table border="1" width= "100%">
				<tr>
					<td colspan="3">标题</td>
				    <td colspan="11">{{ (dataForm.title).length > 40 ? (dataForm.title).substring(0,10) + '...' :  dataForm.title}} </td>
			   	</tr>
			   	<tr>
				   <td colspan="3">来电单位</td>
				   <td colspan="4">{{dataForm.receive_org}}</td>
					<td colspan="3">收文日期</td>
				   <td colspan="4">{{dataForm.create_time}}</td>
			   	</tr>
			 	<tr>
					<td colspan="3">收报类型</td>
					<td colspan="4">{{dataForm.typeName}}</td>
					<td colspan="3">等级</td>
					<td colspan="4">
						<el-tag v-if="dataForm.level == '1'" type="danger">特提</el-tag>
						<el-tag v-else-if="dataForm.level == '2'" type="warning">特急</el-tag>
						<el-tag v-else-if="dataForm.level == '3'" type="info" >加急</el-tag>
						<el-tag v-else-if="dataForm.level == '4'" type="success">平急</el-tag>
						<span v-else>-</span>
					</td>
			   </tr>
				<tr>
					<td colspan="3">状态</td>
					<td colspan="4">
						<el-tag v-if="isSendAll">已完成</el-tag>
						<el-tag v-else-if="dataForm.is_activate == '1'">办理中</el-tag>
						<span v-else>草稿</span>
					</td>
					<td colspan="3">{{dataForm.typeName}}编号</td>
					<!-- <td colspan="4">{{dataForm.flow_code}}</td> -->
					<td colspan="4">{{dataForm.unicode}}</td>
			    </tr>
				<tr>
					<td colspan="3">安全等级</td>
					<td colspan="4">
						<el-tag v-if="dataForm.security_level == '1'" type="danger">绝密</el-tag>
						<el-tag v-else-if="dataForm.security_level == '2'" type="warning">机密</el-tag>
						<el-tag v-else-if="dataForm.security_level == '3'" type="info">秘密</el-tag>
						<el-tag v-else-if="dataForm.security_level == '4'" type="success">明电</el-tag>
						<el-tag v-else-if="dataForm.security_level == '5'" type="success">内部</el-tag>
						<span v-else>-</span>
					</td>
					<td colspan="3">原电编号</td>
					<td colspan="4">{{dataForm.original_code}}</td>
			   </tr>
				<tr>
					<td colspan="3">发方编号</td>
					<td colspan="4">{{dataForm.code}}</td>
					<td colspan="3">页数</td>
					<td colspan="4">{{dataForm.page_num}}</td>
			   </tr>
				<tr>
					<td colspan="3">操作员</td>
					<td colspan="4">{{dataForm.name}}</td>
					<!-- <td colspan="3">{{this.dataForm.typeName}}流水号</td>
					<td colspan="4">{{dataForm.unicode}}</td> -->
			    </tr>
				<tr>
					<td colspan="3">备注</td>
					<td colspan="11">{{dataForm.remark ? dataForm.remark : "-"}}</td>
			    </tr>
				<tr v-show="this.recordId">
					<td colspan="3">收文人姓名</td>
					<td colspan="4">{{dataForm.signTime != '' ? dataForm.signUserName : '-'}}</td>
					<td colspan="3">收文人身份证号</td>
					<td colspan="4">{{dataForm.signTime != '' ? dataForm.signIdCard : '-'}}</td>
			  	</tr>
				<tr v-show="this.recordId">
					<td colspan="3">收文操作员</td>
					<td colspan="4">{{dataForm.signTime != '' ? dataForm.signOperateUserName : '-'}}</td>
					<td colspan="3">收文时间</td>
					<td colspan="4">{{dataForm.signTime != '' ? dataForm.signTime: '-'}}</td>
			  	</tr>
				<!-- <tr v-show="this.recordId">
					<td colspan="3">清退人姓名</td>
					<td colspan="4">{{dataForm.dealTime != '' ? dataForm.dealUsername : '-'}}</td>
					<td colspan="3">清退人身份证号</td>
					<td colspan="4">{{dataForm.dealTime != '' ? dataForm.dealIdCard : '-'}}</td>
			  	</tr> -->
				<tr v-show="this.recordId">
					<td colspan="3">清退操作员</td>
					<td colspan="4">{{dataForm.dealTime != '' ? dataForm.dealOperateUserName : '-'}}</td>
					<td colspan="3">清退时间</td>
					<td colspan="4">{{dataForm.dealTime != '' ? dataForm.dealTime: '-'}}</td>
			  	</tr>

				<!-- <tr v-show="this.recordId">
					<td colspan="3">归档人姓名</td>
					<td colspan="4">{{dataForm.archiveTime != '' ? dataForm.archiveUsername : '-'}}</td>
					<td colspan="3">归档人身份证号</td>
					<td colspan="4">{{dataForm.archiveTime != '' ? dataForm.archiveIdCard : '-'}}</td>
			  	</tr> -->
				<tr v-show="this.recordId">
					<td colspan="3">归档操作员</td>
					<td colspan="4">{{dataForm.archiveTime != '' ? dataForm.archiveOperateUserName : '-'}}</td>
					<td colspan="3">归档时间</td>
					<td colspan="4">{{dataForm.archiveTime != '' ? dataForm.archiveTime: '-'}}</td>
			  	</tr>

				<!-- <tr v-show="this.recordId">
					<td colspan="3">呈批人姓名</td>
					<td colspan="4">{{dataForm.inst_time != '' ? dataForm.inst_username : '-'}}</td>
					<td colspan="3">呈批人身份证号</td>
					<td colspan="4">{{dataForm.inst_time != '' ? dataForm.inst_idcard : '-'}}</td>
			  	</tr>
				<tr v-show="this.recordId">
					<td colspan="3">呈批操作员</td>
					<td colspan="4">{{dataForm.inst_time != '' ? dataForm.instOperateUserName : '-'}}</td>
					<td colspan="3">呈批时间</td>
					<td colspan="4">{{dataForm.inst_time != '' ? dataForm.inst_time: '-'}}</td>
			  	</tr> -->
			</table>
			<!-- 底部按钮 -->
			<span slot="footer" class="dialog-footer">
				<el-button type="primary" @click="visible = false">关 闭</el-button>
			</span>
	</el-dialog>
</template>

<script>
	import {treeDataTranslate} from '../../../utils/utils'
	export default {
		data () {
			return {
				isSendAll: false,
				visible: false,
				recordId: '',
				simpSpell: '',
				dataForm: {
					id: 0,
					unicode: '',
					title: '',
					create_time: '',
					receive_org: '',
					type: '',
					level: '',
					security_level: '',
					original_code: '',
					code: '',
					page_num: '',
					name:'',
					receive_date: '',
					remark: '',
					signIdCard: '',
					signUserName: '',
					signTime: '',
					operateUserName:'',
					busiOrgName: '',
					flow_code: '',
					is_activate: '',
					archiveIdCard: '', 
					archiveTime: '', 
					archiveUsername: '', 
					archiveOperateUserName: '', 
					
					dealTime: '', 
					dealIdCard: '', 
					dealUsername: '', 
					dealOperateUserName: '',
				},
			}
		},
		methods: {
			init (id, recordId) {
				this.dataForm.id = id || 0
				this.recordId = recordId
				this.visible = true
				this.$nextTick(() => {
					let total = 0
					let isSendTotal = 0
					var totalSql = `select count(*) as total from receive_record where file_id  = '${id}'`;
					var isSendTotalSql = `select count(*) as isSendTotal from receive_record where file_id  = '${id}' and is_send = '1'`;
					this.db.execSQL(totalSql).then(data => {
						total = data[0].total
						this.db.execSQL(isSendTotalSql).then(data => {
							isSendTotal = data[0].isSendTotal
							this.isSendAll = total == isSendTotal
						})
					})
					if (this.dataForm.id) {
						var sql = "SELECT t1.*,t2.name FROM receive_file t1 LEFT JOIN sys_user t2 on t1.user_id = t2.id WHERE t1.id = '" + this.dataForm.id + "'" ;
						this.db.execSQL(sql).then(data => {
							if (data){
								this.dataForm.title = data[0].title
								this.dataForm.unicode = data[0].unicode
								this.dataForm.create_time = data[0].create_time
								this.dataForm.receive_org = data[0].receive_org
								this.dataForm.type = data[0].type
								this.dataForm.flow_code = data[0].flow_code
								this.dataForm.is_activate = data[0].is_activate
								this.dataForm.level = data[0].level
								this.dataForm.security_level = data[0].security_level
								this.dataForm.original_code = data[0].original_code
								this.dataForm.code = data[0].code
								this.dataForm.page_num = data[0].page_num
								this.dataForm.name = data[0].name								
								this.dataForm.receive_date = data[0].receive_date
								this.dataForm.remark = data[0].remark
								switch (this.dataForm.type) {
									case '1':
										this.dataForm.typeName = "和机明收"
										this.simpSpell = '和机明收'
										break;
									case '2':
										this.dataForm.typeName = "和机密收"
										this.simpSpell = '和机密收'
										break;
									case '3':
										this.dataForm.typeName = "和党政收"
										this.simpSpell = '和党政收'
										break;
									case '4':
										this.dataForm.typeName = "和材料收"
										this.simpSpell = '和材料收'
										break;
									case '-1':
										this.dataForm.typeName = "和机明发"
										this.simpSpell = '和机明发'
										break;
									case '-2':
										this.dataForm.typeName = "和机密发"
										this.simpSpell = '和机密发'
										break;
									case '-3':
										this.dataForm.typeName = "和党政发"
										this.simpSpell = '和党政发'
										break;
									case '-4':
										this.dataForm.typeName = "和材料发"
										this.simpSpell = '和材料发'
										break;
									default:
										break;
								}
							}
						});
						if(this.recordId){
							var sql = `SELECT
											t1.sign_idcard,
											t1.sign_time,
											t1.sign_username,
											t3.name AS signOperateUserName,
											
											t1.archive_idcard,
											t1.archive_time,
											t1.archive_username,
											t5.name as archiveOperateUserName,
											
											t1.deal_time,
											t1.deal_idcard,
											t1.deal_username,
											t6.name AS dealOperateUserName,

											t1.inst_time,
											t1.inst_idcard,
											t1.inst_username,
											t7.name AS instOperateUserName,
											
											t4.name as busiOrgName
										FROM
											receive_record t1
												LEFT JOIN receive_file t2 ON t1.file_id = t2.id
												LEFT JOIN sys_user t3 ON t1.sign_user_id = t3.id
												LEFT JOIN busi_org t4 ON t1.busi_org_id = t4.id 
												LEFT JOIN sys_user t5 ON t1.archive_user_id = t5.id
												LEFT JOIN sys_user t6 ON t1.deal_user_id = t6.id
												LEFT JOIN sys_user t7 ON t1.inst_user_id = t7.id
										WHERE
											t1.id = '${this.recordId}' `
											// console.log(sql);
							this.db.execSQL(sql).then(data => {
								if(data.length > 0){
									this.dataForm.busiOrgName = data[0].busiOrgName ? data[0].busiOrgName : ''

									this.dataForm.signIdCard = data[0].sign_idcard ? data[0].sign_idcard : ''
									this.dataForm.signTime = data[0].sign_time ? data[0].sign_time : ''
									this.dataForm.signUserName = data[0].sign_username ? data[0].sign_username : ''
									this.dataForm.signOperateUserName = data[0].signOperateUserName ? data[0].signOperateUserName : ''
									

									this.dataForm.archiveIdCard = data[0].archive_idcard ? data[0].archive_idcard : ''
									this.dataForm.archiveTime = data[0].archive_time ? data[0].archive_time : ''
									this.dataForm.archiveUsername = data[0].archive_username ? data[0].archive_username : ''
									this.dataForm.archiveOperateUserName = data[0].archiveOperateUserName ? data[0].archiveOperateUserName : ''

									this.dataForm.dealTime = data[0].deal_time ? data[0].deal_time : ''
									this.dataForm.dealIdCard = data[0].deal_idcard ? data[0].deal_idcard : ''
									this.dataForm.dealUsername = data[0].deal_username ? data[0].deal_username : ''
									this.dataForm.dealOperateUserName = data[0].dealOperateUserName ? data[0].dealOperateUserName : ''

									this.dataForm.inst_time = data[0].inst_time ? data[0].inst_time : ''
									this.dataForm.inst_idcard = data[0].inst_idcard ? data[0].inst_idcard : ''
									this.dataForm.inst_username = data[0].inst_username ? data[0].inst_username : ''
									this.dataForm.instOperateUserName = data[0].instOperateUserName ? data[0].instOperateUserName : ''
									console.log(this.dataForm);
								}
							})
						}
					}
				});
				var sql = "select * from busi_org ";
				this.db.execSQL(sql).then(data => {
					if (data){
						this.orgList = treeDataTranslate(data)
					}
				});
			}
		}
	}
</script>

<style scoped>
	table{border-collapse:collapse; text-align :center} /*合并间距*/ 
	table,table td{border:1px solid #ddd} /*表格带线框,6像素的间距*/ 
	table td{padding:10px} /*单元格6像素的间距*/ 
	table td:nth-child(odd){background-color:#eee;font-weight: 500;} /*表头带背景色*/ 
</style>