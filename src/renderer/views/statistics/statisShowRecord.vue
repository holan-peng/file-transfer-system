<template>
	<el-dialog
		width="80%"
		:title="dataForm.title"
		:close-on-click-modal="false"
		:visible.sync="visible">
		<div style="padding: 15px;" class="mod-config">
			<el-form :inline="true" :model="dataForm" @keyup.enter.native="getDataList()">
				<el-form-item>
					<el-button type="primary" icon="el-icon-download" @click="exportHandle()">导出</el-button>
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
				<el-table-column prop="title" header-align="center" align="center" label="标题"  width="300">
					<template slot-scope="scope">
						<el-popover trigger="hover" placement="top">
						<p>来电单位: {{ scope.row.receive_org }}</p>
						<p>收发文日期: {{ scope.row.create_time }}</p>
						<p>原电编号: {{ scope.row.original_code }}</p>
						<p>发方编号: {{ scope.row.code }}</p>
						<p>页数: {{ scope.row.page_num }}</p>
						<p>等级: {{ scope.row.level_cn }}</p>
						<p>密级: {{ scope.row.security_level_cn }}</p>
						<div slot="reference" class="name-wrapper">
							<el-tag size="medium">{{ scope.row.title }}</el-tag>
						</div>
						</el-popover>
					</template>
				</el-table-column>
				<el-table-column prop="unicode" header-align="center" align="center" label="收发文编号"  width="200"></el-table-column>
				<el-table-column prop="type_cn" header-align="center" align="center" label="收文类型"  width="120"></el-table-column>
				<el-table-column prop="orgName" header-align="center" align="center" label="收电单位"  width="120"></el-table-column>
				<el-table-column prop="is_send" header-align="center" align="center" label="是否办理" width="80">
					<template slot-scope="scope">
						<el-tag v-if="scope.row.is_send == '0'" size="small" type="warning">否</el-tag>
						<el-tag v-if="scope.row.is_send == '1'" size="small" type="primary">是</el-tag>
					</template>
				</el-table-column>
				<el-table-column prop="is_archive" header-align="center" align="center" label="是否存档" width="80">
					<template slot-scope="scope">
						<el-tag v-if="scope.row.is_archive == '0'" size="small" type="warning">否</el-tag>
						<el-tag v-if="scope.row.is_archive == '1'" size="small" type="primary">是</el-tag>
						<!-- <el-popover trigger="hover" placement="top">
						<p>说明: {{ scope.row.archive_report}}</p>
						<div slot="reference" class="name-wrapper">
							<el-tag v-if="scope.row.is_archive == '0'" size="small" type="warning">否</el-tag>
							<el-tag v-if="scope.row.is_archive == '1'" size="small" type="primary">是</el-tag>
						</div>
						</el-popover> -->
					</template>
				</el-table-column>
				<el-table-column prop="is_repel" header-align="center" align="center" label="是否清退" width="80">
					<template slot-scope="scope">
						<el-tag v-if="scope.row.is_repel == '0'" size="small" type="warning">否</el-tag>
						<el-tag v-if="scope.row.is_repel == '1'" size="small" type="primary">是</el-tag>
					</template>
				</el-table-column>
				<el-table-column prop="remark" header-align="center" align="center" show-overflow-tooltip label="备注" width="200"></el-table-column>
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
		</div>
	</el-dialog>
</template>

<script>
	import { export_json_to_excel } from '../../utils/Export2Excel'
	import {formatJson} from '../../utils/utils'
	import { format } from "date-fns";
	export default {
		data () {
			return {
				recordListSql: '',
				name: '',
				params: {},
				dataForm: {
					title: '',
				},
				visible: false,
				dataList: [],
				pageNo: 1,
				pageSize: 10,
				totalPage: 0,
				dataListLoading: false,
				sortFormat: {
					prop:'create_time',
					order:'descending'
				} 
			}
		},
		components: {
			
		},
		methods: {
			// 获取数据列表
			init (name, params) {
				// console.log(params)
				this.name = name
				this.params = params
				this.visible = true
				let selectSql = `
					SELECT
						t1.*,
						t2.title,
						t2.unicode,
						t2.receive_org,
						t2.create_time as receive_time,
						t2.original_code,
						t2.code,
						t2.page_num,
						user.name as operator,
						CASE t2.level
						WHEN '1' THEN '特提'
						WHEN '2' THEN '特急'
						WHEN '3' THEN '加急'
						WHEN '4' THEN '平急'
						ELSE '-' END as level_cn,
						CASE t2.security_level
						WHEN '1' THEN '绝密'
						WHEN '2' THEN '机密'
						WHEN '3' THEN '秘密'
						WHEN '4' THEN '明电'
						WHEN '5' THEN '内部'
						ELSE '-' END as security_level_cn,
						CASE t2.type
						WHEN '1' THEN '和机明收'
						WHEN '2' THEN '和机密收'
						WHEN '3' THEN '和党政收'
						WHEN '4' THEN '和材料收'
						WHEN '-1' THEN '和机明发'
						WHEN '-2' THEN '和机密发'
						WHEN '-3' THEN '和党政发'
						WHEN '-4' THEN '和材料发'
						ELSE '-' END as type_cn,
						t3.name as orgName
					FROM	
						receive_record t1
						LEFT JOIN receive_file t2 ON t1.file_id = t2.id
						LEFT JOIN sys_user user ON user.id = t1.user_id
						LEFT JOIN busi_org t3 ON t1.busi_org_id = t3.id 
					WHERE t2.unicode is not null 
				`
				switch (name) {
					case '未办理':
						selectSql += ` and t1.is_send = '0'`
						break;
					case '已办理':
						selectSql += ` and t1.is_send = '1'`
						break;
					case '已存档':
						selectSql += ` and t1.is_archive = '1'`
						break;
					case '已清退':
						selectSql += ` and t1.is_repel = '1'`
						break;
					case '办理未处理':
						selectSql += ` and t1.is_send = '1' and t1.is_archive = '0' and t1.is_repel = '0'`
						break;
					default:
						break;
				}
				// 单位名称
				selectSql += params.org_name ? " AND t3.name like '%" + params.org_name + "%'": '';
				// 发文时间
				selectSql += params.dateRegin ? ` and t1.create_time >= '${params.dateRegin[0]}'
									and t1.create_time <= '${params.dateRegin[1]} 23:59:59'` : ``;
				// 发文标题
				selectSql += params.title ? ` and t2.title = '${params.title}' ` : ``;
				// 收发文编号
				selectSql += params.unicode ? " and t2.unicode like '%" + params.unicode + "%'": '';
				// 发电单位
				selectSql += params.receive_org ? " and t2.receive_org like '%" + params.receive_org + "%'": '';
				// 收发文编码
				selectSql += params.code ? " and t2.code = '" + params.code + "'" : '';
				// 收发文原电编号
				selectSql += params.original_code ? " and t2.original_code = '" + params.original_code + "'": '';
				selectSql += ` group by t1.id order by t1.create_time desc`
				// console.log(selectSql);
				this.recordListSql = selectSql
				this.dataListLoading = true
				this.db.querySqlPage(selectSql, this.pageSize, this.pageNo).then(data => {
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
				this.init(this.name, this.params)
			},
			// 当前页
			currentChangeHandle (val) {
				this.pageNo = val
				this.init(this.name, this.params)
			},
			// 导出
			exportHandle(){
				this.db.querySqlExcel(this.recordListSql).then(data => {
					console.log(data);
					if (data) {
						const tHeader = ['标题','来电单位','收电单位','收发文编号','发文日期', '文件类型', '等级', '密级', '原电编号','发方编号','页数', '备注','操作员', '机要员姓名', '机要员手机号', '机要员身份证号'];
						const filterVal = ['title', 'receive_org', 'orgName', 'unicode', 'create_time', 'type_cn', 'level_cn', 'security_level_cn', 'original_code', 'code', 'page_num', 'remark', 'operator', 'orgUserName' ,'orgUserPhone' ,'orgUserIdCard'];
						const d2 = formatJson(filterVal, data);
						var time = format(new Date(), "yyyyMMddHHmmss");
						export_json_to_excel(tHeader, d2, '记录查询' + time)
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