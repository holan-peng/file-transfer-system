<template>
	<div style="padding: 15px;" class="mod-config">
		<el-form :inline="true" :model="dataForm" ref="dataForm" @keyup.enter.native="getDataList()">
			<el-form-item prop="unicode">
				<el-input v-model="dataForm.unicode" placeholder="收发文编号" clearable></el-input>
			</el-form-item>
			<el-form-item prop="original_code">
				<el-input v-model="dataForm.original_code" placeholder="原电编号" clearable></el-input>
			</el-form-item>
			<el-form-item prop="code">
				<el-input v-model="dataForm.code" placeholder="发方编号" clearable></el-input>
			</el-form-item>
			<el-form-item prop="org_name">
				<el-input v-model="dataForm.org_name" placeholder="收文单位名称" clearable></el-input>
			</el-form-item>
			<el-form-item prop="receive_org">
				<el-input v-model="dataForm.receive_org" placeholder="来电单位" clearable></el-input>
			</el-form-item>
			<el-form-item prop="dateRegin">
				<el-date-picker
					v-model="dataForm.dateRegin"
					type="daterange"
					range-separator="至"
					format="yyyy-MM-dd"
					value-format="yyyy-MM-dd"
					start-placeholder="办理开始时间"
					end-placeholder="办理截止时间">
				</el-date-picker>
			</el-form-item>
			<el-form-item prop="title">
				<el-autocomplete
					v-model="dataForm.title"
					:fetch-suggestions="querySearchAsync"
					placeholder="请输入发文标题"
					@select="handleSelect"
				></el-autocomplete>
			</el-form-item>
			<el-form-item>
				<el-button type="primary" icon="el-icon-search" @click="getDataList()">查询</el-button>
				<el-button @click="resetForm('dataForm')">重置</el-button>
			</el-form-item>
		</el-form>
		<el-row :gutter="20">
			<el-col :span="12">
				<div ref="pie1" :style="{width: '100%', height: '400px'}"></div>
			</el-col>
			<el-col :span="12">
				<div id="pie2" :style="{width: '100%', height: '400px'}"></div>
			</el-col>
		</el-row>
		<el-row :gutter="20">
			<!-- <el-col :span="12">
				<div id="pie3" :style="{width: '100%', height: '400px'}"></div>
			</el-col> -->
			<el-col :span="24">
				<div id="bar" :style="{width: '100%', height: '400px'}"></div>
			</el-col>
		</el-row>
		<statisShowRecord v-if="statisShowRecordVisible" ref="statisShowRecord" @refreshDataList="getDataList"></statisShowRecord>
	</div>
</template>

<script>
	import * as echarts from 'echarts';
	import statisShowRecord from './statisShowRecord'
	export default {
		data () {
			return {
				statisShowRecordVisible: false,
				dataForm: {
					title: '',
					dateRegin: [],
					unicode: '',
					original_code: '',
					code: '',
					org_name: '',
					receive_org: '',
				}
			}
		},
		components: {
			statisShowRecord
		},
		mounted () {
			this.getDataList()
		},
		methods: {
			getDataList(){
				if(this.dataForm.dateRegin && this.dataForm.dateRegin.length == 0){
					this.dataForm.dateRegin.push(this.$moment().subtract('days', 7).format('YYYY-MM-DD'))
					this.dataForm.dateRegin.push(this.$moment().format('YYYY-MM-DD'))
				}
				this.initPie()
				this.initPie2()
				// this.initPie3()
				this.inithistogram()
			},
			resetForm(formName) {
				 this.$nextTick(()=>{
                    this.$refs[formName].resetFields();
                })
			},
			// 获取数据列表
			initPie () {
				let that = this
				var dateBetween = this.dataForm.dateRegin ? `and t1.create_time >= '${this.dataForm.dateRegin[0]}'
									and t1.create_time <= '${this.dataForm.dateRegin[1]} 23:59:59'` : ``;
				// 发文标题
				var titleCondition = this.dataForm.title ? `and t4.title = '${this.dataForm.title}'` : ``;
				// 收发文编号
				titleCondition += this.dataForm.unicode ? " and t4.unicode like '%" + this.dataForm.unicode + "%'": '';
				// 发电单位
				titleCondition += this.dataForm.receive_org ? " and t4.receive_org like '%" + this.dataForm.receive_org + "%'": '';
				// 收发文编码
				titleCondition += this.dataForm.code ? " and t4.code = '" + this.dataForm.code + "'" : '';
				// 收发文原电编号
				titleCondition += this.dataForm.original_code ? " and t4.original_code = '" + this.dataForm.original_code + "'": '';
				// 单位名称
				titleCondition += this.dataForm.org_name ? " AND t5.name like '%" + this.dataForm.org_name + "%'": '';
				// org_name
				var sql =`SELECT
								(CASE t3.value WHEN '1' THEN '已办理' ELSE '未办理' END ) as name,
								IFNULL(a.c ,0) as value
							FROM
								sys_dic t3
								LEFT JOIN (
								SELECT
									t2.value,
									count( * ) AS c 
								FROM
									receive_record t1
									LEFT OUTER JOIN sys_dic t2 ON t1.is_send = t2.value 
									LEFT JOIN receive_file t4 ON t1.file_id = t4.id
									LEFT JOIN busi_org t5 ON t1.busi_org_id = t5.id
								WHERE
									t2.KEY = 'yes_no' 
									and t4.unicode is not null
									${dateBetween}
									${titleCondition}
								GROUP BY
									t1.is_send 
								) a ON t3.value = a.value 
							WHERE
								t3.KEY = 'yes_no'`
				// console.log(sql);
				this.db.execSQL(sql).then(data => {
					var option = {
						title: {
							text: '收文办理统计图',
							subtext: '',
							left: 'center'
						},
						tooltip: {
							trigger: 'item'
						},
						legend: {
							orient: 'vertical',
							left: 'left',
						},
						series: [
							{
								name: '访问来源',
								type: 'pie',
								radius: '50%',
								data: data,
								emphasis: {
									itemStyle: {
										shadowBlur: 10,
										shadowOffsetX: 0,
										shadowColor: 'rgba(0, 0, 0, 0.5)'
									}
								}
							}
						],
						color: ['rgb(131,175,155)','rgb(255,165,79)']
					}
					
					var myChart1 = echarts.init(this.$refs.pie1);
					myChart1.setOption(option)
					myChart1.on("click", function (param){
						that.clickePie(param)
					});
				})
			},
			initPie2 () {
				let that = this
				var dateBetween = this.dataForm.dateRegin ? `and t1.create_time >= '${this.dataForm.dateRegin[0]}'
									and t1.create_time <= '${this.dataForm.dateRegin[1]} 23:59:59'` : ``
				var titleCondition = this.dataForm.title ? `and t2.title = '${this.dataForm.title}'` : ``
				// 收发文编号
				titleCondition += this.dataForm.unicode ? " and t2.unicode like '%" + this.dataForm.unicode + "%'": '';
				// 发电单位
				titleCondition += this.dataForm.receive_org ? " and t2.receive_org like '%" + this.dataForm.receive_org + "%'": '';
				// 收发文编码
				titleCondition += this.dataForm.code ? " and t2.code = '" + this.dataForm.code + "'" : '';
				// 收发文原电编号
				titleCondition += this.dataForm.original_code ? " and t2.original_code = '" + this.dataForm.original_code + "'": '';
				// 单位名称
				titleCondition += this.dataForm.org_name ? " AND t3.name like '%" + this.dataForm.org_name + "%'": '';
				var sql = `SELECT
									'已存档' AS name,
									count( * ) AS value 
								FROM
									receive_record t1
									LEFT JOIN receive_file t2 ON t1.file_id = t2.id
									LEFT JOIN busi_org t3 ON t1.busi_org_id = t3.id
								WHERE
									is_archive = '1' 
									${dateBetween}
									${titleCondition}
							UNION
								SELECT
									'已清退' AS name,
									count( * ) AS value 
								FROM
									receive_record t1
									LEFT JOIN receive_file t2 ON t1.file_id = t2.id
									LEFT JOIN busi_org t3 ON t1.busi_org_id = t3.id
								WHERE
									is_repel = '1'
									${dateBetween}
									${titleCondition} 
							UNION
								SELECT
									'办理未处理' AS name,
									count( * ) AS value 
								FROM
									receive_record t1
									LEFT JOIN receive_file t2 ON t1.file_id = t2.id
									LEFT JOIN busi_org t3 ON t1.busi_org_id = t3.id 
								WHERE
									is_send = '1' and is_archive = '0' and is_repel = '0'	
									${dateBetween}
									${titleCondition} 
								`
				this.db.execSQL(sql).then(data => {
					var option = {
						title: {
							text: '收文清退/存档统计图',
							subtext: '',
							left: 'center'
						},
						tooltip: {
							trigger: 'item'
						},
						legend: {
							orient: 'vertical',
							left: 'left',
						},
						series: [
							{
								name: '访问来源',
								type: 'pie',
								radius: '50%',
								data: data,
								// emphasis: {
								// 	itemStyle: {
								// 		shadowBlur: 10,
								// 		shadowOffsetX: 0,
								// 		shadowColor: 'rgba(0, 0, 0, 0.5)'
								// 	}
								// }
							},
						],
						color: ['rgb(249,205,173)','rgb(200,200,169)','rgb(255,165,19)']
					}
					var myChart1 = echarts.init(document.getElementById('pie2'));
					myChart1.setOption(option)
					myChart1.on("click", function (param){
						that.clickePie(param)
					});
				})
			},
			initPie3 () {
				let that = this
				var dateBetween = this.dataForm.dateRegin ? `and t1.create_time >= '${this.dataForm.dateRegin[0]}'
									and t1.create_time <= '${this.dataForm.dateRegin[1]} 23:59:59'` : ``
				var titleCondition = this.dataForm.title ? `and t4.title = '${this.dataForm.title}'` : ``
				var sql =`SELECT
							( CASE t3.value WHEN '1' THEN '已清退' ELSE '未清退' END ) AS name,
							IFNULL( a.c, 0 ) AS value 
						FROM
							sys_dic t3
							LEFT JOIN (
							SELECT
								t2.value,
								count( * ) AS c 
							FROM
								receive_record t1
								LEFT OUTER JOIN sys_dic t2 ON t1.is_repel = t2.value
								LEFT JOIN receive_file t4 ON t1.file_id = t4.id 
							WHERE
								t2.KEY = 'yes_no' 
								${dateBetween}
								${titleCondition}
								and t1.is_send = '1'
							GROUP BY
								t1.is_send 
							) a ON t3.value = a.value 
						WHERE
							t3.KEY = 'yes_no'`
				this.db.execSQL(sql).then(data => {
					var option = {
						title: {
							text: '收文清退统计图',
							subtext: '',
							left: 'center'
						},
						tooltip: {
							trigger: 'item'
						},
						legend: {
							orient: 'vertical',
							left: 'left',
						},
						series: [
							{
								name: '访问来源',
								type: 'pie',
								radius: '50%',
								data: data,
								emphasis: {
									itemStyle: {
										shadowBlur: 10,
										shadowOffsetX: 0,
										shadowColor: 'rgba(0, 0, 0, 0.5)'
									}
								},
								normal:{
                                    color:function(params) {
                                    //自定义颜色
                                    var colorList = [          
                                            '#FF0000','#FE8463', '#00FFFF','#00FF00','#FFFF00','#FF8C00',
                                        ];
                                        return colorList[params.dataIndex]
                                     }
                                }
							}
						],
						color: ['rgb(238,59,59)','rgb(238,238,0)']
					}
					var myChart1 = echarts.init(document.getElementById('pie3'));
					myChart1.setOption(option)
					myChart1.on("click", function (param){
						that.clickePie(param)
					});
				})
			},
			inithistogram(){
				var x = []
				var y = []
				var option = {}
				var sql = `select a.key, IFNULL(b.value,0) as value from (
								SELECT SUBSTR(date('now', '1 day'),6, 10)  as key UNION  
								SELECT SUBSTR(date('now'),6, 10) as key UNION    
								SELECT SUBSTR(date('now', '-1 day'),6, 10) as key UNION    
								SELECT SUBSTR(date('now', '-2 day'),6, 10) as key UNION    
								SELECT SUBSTR(date('now', '-3 day'),6, 10) as key UNION    
								SELECT SUBSTR(date('now', '-4 day'),6, 10) as key UNION    
								SELECT SUBSTR(date('now', '-5 day'),6, 10) as key
							) a
							LEFT JOIN ( SELECT SUBSTR(date(create_time),6, 10) as key, count( * ) AS value FROM receive_file 
							where create_time > date('now', '-7 day') GROUP BY SUBSTR(date(create_time),6, 10) ) b ON a.key = b.key`
				this.db.execSQL(sql).then(data => {
					if (data){
						// console.log(data)
						data.forEach(element => {
							x.push(element.key)
							y.push(element.value)
						});
						option = {
							title: {
								text: '收文数量统计图',
								subtext: `${x[0]} 至 ${x[x.length - 1]}`,
								left: 'center'
							},
							xAxis: {
								type: 'category',
								data: x
							},
							yAxis: {
								type: 'value'
							},
							series: [{
								data: y,
								type: 'line'
							}]
						};
						var myChart = echarts.init(document.getElementById('bar'));
						myChart.setOption(option);
					}
				});	
			},
			querySearchAsync(queryString, cb) {
				var sql = `select title as value from receive_file where title like '%${queryString}%' ORDER BY create_time desc LIMIT 0,10`
				this.db.execSQL(sql).then(data => {
					// console.log(data)
					cb(data)
				})
				
			},
			clickePie(param){
				console.log(param);
				this.statisShowRecordVisible = true
				this.$nextTick(() => {
					this.$refs.statisShowRecord.init(param.name , this.dataForm)
				})
			},
			handleSelect(item) {
				// console.log(item);
			}
		}
	}
</script>
<style>
 .el-autocomplete {
    width: 330px;
  }
  .el-date-picker{
	  width: 330px;
  }
</style>
