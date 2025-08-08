<template>
	<div style="padding: 15px;" class="mod-config">
		<el-form :inline="true" :model="dataForm" ref="dataForm" @keyup.enter.native="getDataList()">
			<el-form-item prop="year">
				<el-date-picker v-model="dataForm.year" type="year" placeholder="选择年" value-format="yyyy"/>
			</el-form-item>
			<el-form-item>
				<el-button type="primary" icon="el-icon-search" @click="getDataList()">查询</el-button>
			</el-form-item>
		</el-form>
		<el-row :gutter="20">
			<table border="1" width="100%">
				<tr>
					<td colspan="12">年度统计</td>
				</tr>
				<tr v-for="(item,i) in result" :key="i">
					<td colspan="11">
						{{item.value}}
					</td>
				</tr>
			</table>
		</el-row>
	</div>
</template>

<script>
	export default {
		data() {
			return {
				dataForm: {
					year: '',
				},
				result: []
			}
		},
		mounted() {
			this.getDataList()
		},
		methods: {
			getDataList() {
				this.init()
			},
			init() {
				this.dataForm.year = this.dataForm.year ? this.dataForm.year : this.$moment().format('YYYY')
				var sql = `select CASE t1.type
								WHEN '1' THEN '和机明收'
								WHEN '2' THEN '和机密收'
								WHEN '3' THEN '和党政收'
								WHEN '4' THEN '和材料收'
								WHEN '-1' THEN '和机明发'
								WHEN '-2' THEN '和机密发'
								WHEN '-3' THEN '和党政发'
								WHEN '-4' THEN '和材料发'
								ELSE '-' END as type_cn,
								ifnull(t4.sl, 0) as sl,
								ifnull(t5.l, 0) as l,
								ifnull(t6.sll, 0) as sll,
								ifnull(t.totalFile, 0) as totalFile,
								ifnull(t2.receiveOrgNum, 0) as receiveOrgNum,
								ifnull(t3.pageNum, 0) as pageNum
							from receive_file t1
							left join (select type, count(*) as totalFile 
										from receive_file where create_time like '${this.dataForm.year}%' group by type) t on t1.type = t.type
							left join (
								select type,count(*) as receiveOrgNum from (
								select type,receive_org from receive_file where create_time like '${this.dataForm.year}%' group by type,receive_org 
								)a group by type
							) t2 on t1.type = t2.type
							left join (select type, sum(page_num) as pageNum from receive_file where create_time like '${this.dataForm.year}%' group by type) t3 on t1.type = t3.type
							left join (select type,count(*) as sl from receive_file rf where rf.security_level = '1' and create_time like '${this.dataForm.year}%' group by type) t4 on t1.type = t4.type
							left join (select type,count(*) as l from receive_file rf where rf.level = '1' and create_time like '${this.dataForm.year}%' group by type) t5 on t1.type = t5.type
							left join (select type,count(*) as sll from receive_file rf where rf.security_level = '1' and rf.level = '1' and create_time like '${this.dataForm.year}%' group by type) t6 on t1.type = t6.type
							group by type_cn
							`
				this.db.execSQL(sql).then(data => {
					data.forEach(o => {
						o.value = `全年${o.type_cn}${o.totalFile}份，${o.receiveOrgNum}家，${o.pageNum}页，其中特提${o.l}份，绝密${o.sl}份，特提绝密${o.sll}份。`
					});
					this.result = data
				})
			},
		}
	}
</script>
<style scoped>
	table{border-collapse:collapse; text-align :center} /*合并间距*/ 
	table,table td{border:1px solid #ddd} /*表格带线框,6像素的间距*/ 
	table td{padding:10px} /*单元格6像素的间距*/ 
	table td:nth-child(odd){background-color:#eee;font-weight: 500;} /*表头带背景色*/ 
</style>