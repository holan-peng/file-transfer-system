import Layout from '@/layout'
import layoutT from '@/layoutT'
const Login = () => import('@/views/login')
const Notfound = () => import('@/views/404')
/**
* hidden: true                   if `hidden:true` will not show in the sidebar(default is false)
* alwaysShow: true               if set true, will always show the root menu, whatever its child routes length
*                                if not set alwaysShow, only more than one route under the children
*                                it will becomes nested mode, otherwise not show the root menu
* redirect: noredirect           if `redirect:noredirect` will no redirct in the breadcrumb
* name:'router-name'             the name is used by <keep-alive> (must set!!!)
* meta : {
    title: 'title'               the name show in submenu and breadcrumb (recommend set)
    icon: 'svg-name'             the icon show in the sidebar,
  }
**/

/**
 * hidden: true                 如果在模板中使用该选项,则不会在侧栏显示该路由(例如：Dashboard),如果是在第一个子路由中使用,侧栏则只显示第一个子路由的名字和图标(例如: Form)
 * alwaysShow: true             如果设置为true它则会始终显示根菜单,无视自路由长度,没有设置的话,就会折叠起来(不清楚为什么没有作用,可能是我写错位置了?)
 * redirect: noredirect         若设置为noredirect则顶部面包屑不能够为其重定向.
 * onlyShowfirst: false         若该设置为true时，将会无视其有多少个孩子路由，只会显示第一个子路由并将其设置为根菜单
 * name:'router-name'           路由名称,此项为必须填写项
 * meta : {
    title: 'title'               这里的名字决定了面包屑和侧栏的名字
    icon: 'svg-name'             当你在svg文件夹内加入了你的图标,那么在这里填写图标名他就会显示在侧栏
  }
 **/
export default [
  { path: '/login', component: Login, hidden: true },
  { path: '*', component: Notfound, hidden: true },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    name: '主页',
    hidden: true,
    children: [{
      path: 'dashboard',
      name: '总览',
      component: () => import('@/components/LandingPage')
    }]
  },
  {
    path: '/systemManage',
    name: '系统管理',
    component: Layout,
    meta: { title: '系统管理', icon: 'RxitongYH' },
    children: [
      {
        path: 'systemUser',
        name: 'systemUser',
        component: () => import('@/views/systemManage/systemUser'),
        meta: { title: '系统用户管理', icon: 'RxitongYH' }
      }
    ]
  },
  {
    path: '/busiManage',
    component: Layout,
    name: '业务管理',
    meta: { title: '业务管理', icon: 'RyewuGL' },
    children: [
      {
        path: 'busiOrg',
        name: '机构管理',
        component: () => import('@/views/busiManage/busiOrgManage'),
        meta: { title: '机构管理', icon: 'RdisanfangjigouGL' }
      },
      {
        path: 'busiUser',
        name: '机要员管理',
        component: () => import('@/views/busiManage/busiUserManage'),
        meta: { title: '机要员管理', icon: 'RdisanfangYH' }
      },
    ]
  },
  // 明收
  {
    path: '/receiveFile_1',
    component: Layout,
    name: '和机明收',
    meta: { title: '和机明收', icon: 'RyewuGL' },
    children: [
      {
        path: 'receiveFile_1',
        name: 'receiveFile_1',
        component: () => import('@/views/busiManage/receive/receiveFile_1'),
        meta: { title: '和机明收', icon: 'Rmingshou' }
      }
    ]
  },
  {
    path: '/postFile_1',
    component: Layout,
    name: '和机明发',
    meta: { title: '和机明发', icon: 'RyewuGL' },
    children: [
      {
        path: 'postFile_1',
        name: 'postFile_1',
        component: () => import('@/views/busiManage/receive/postFile_1'),
        meta: { title: '和机明发', icon: 'Rmingshou' }
      }
    ]
  },
  // 密收
  {
    path: '/receiveFile_2',
    component: Layout,
    name: '和机密收',
    meta: { title: '和机密收', icon: 'RyewuGL' },
    children: [
      {
        path: 'receiveFile_2',
        name: 'receiveFile_2',
        component: () => import('@/views/busiManage/receive/receiveFile_2'),
        meta: { title: '和机密收', icon: 'Rmishou' }
      }
    ]
  },
  {
    path: '/postFile_2',
    component: Layout,
    name: '和机密发',
    meta: { title: '和机密发', icon: 'RyewuGL' },
    children: [
      {
        path: 'postFile_2',
        name: 'postFile_2',
        component: () => import('@/views/busiManage/receive/postFile_2'),
        meta: { title: '和机密发', icon: 'Rmishou' }
      }
    ]
  },
  // 党政收
  {
    path: '/receiveFile_3',
    component: Layout,
    name: '和党政收',
    meta: { title: '和党政收', icon: 'RyewuGL' },
    children: [
      {
        path: 'receiveFile_3',
        name: 'receiveFile_3',
        component: () => import('@/views/busiManage/receive/receiveFile_3'),
        meta: { title: '和党政收', icon: 'Rzhengshou' }
      }
    ]
  },
  {
    path: '/postFile_3',
    component: Layout,
    name: '和党政发',
    meta: { title: '和党政发', icon: 'RyewuGL' },
    children: [
      {
        path: 'postFile_3',
        name: 'postFile_3',
        component: () => import('@/views/busiManage/receive/postFile_3'),
        meta: { title: '和党政发', icon: 'Rzhengshou' }
      }
    ]
  },
  // 材料收
  {
    path: '/receiveFile_4',
    component: Layout,
    name: '和材料收',
    meta: { title: '和材料收', icon: 'RyewuGL' },
    children: [
      {
        path: 'receiveFile_4',
        name: 'receiveFile_4',
        component: () => import('@/views/busiManage/receive/receiveFile_4'),
        meta: { title: '和材料收', icon: 'Rcailiaoshou' }
      }
    ]
  },
  {
    path: '/postFile_4',
    component: Layout,
    name: '和材料发',
    meta: { title: '和材料发', icon: 'RyewuGL' },
    children: [
      {
        path: 'postFile_4',
        name: 'postFile_4',
        component: () => import('@/views/busiManage/receive/postFile_4'),
        meta: { title: '和材料发', icon: 'Rcailiaoshou' }
      }
    ]
  },
  {
    path: '/busiManage',
    component: Layout,
    name: '收发文记录',
    meta: { title: '收发文记录', icon: 'RyewuGL' },
    children: [
      {
        path: 'receiveFileRecordManage',
        name: '文件办理',
        component: () => import('@/views/busiManage/receive/receiveFileRecordManage'),
        meta: { title: '文件办理', icon: 'receiveFileRecordManage' }
      },
      {
        path: 'dealArchiveManage',
        name: '清退归档管理',
        component: () => import('@/views/busiManage/receive/dealArchiveManage'),
        meta: { title: '清退归档', icon: 'dealArchiveManage' }
      },
    ]
  },
  {
    path: '/statistics',
    component: Layout,
    name: '报表统计',
    meta: { title: '报表统计', icon: 'RyewuGL' },
    children: [
      {
        path: 'receivePie',
        name: '收发文图表',
        component: () => import('@/views/statistics/receivePie'),
        meta: { title: '收发文图表', icon: 'pie' }
      },
      {
        path: 'statisticsEdit',
        name: '收发文统计',
        component: () => import('@/views/statistics/statisticsEdit'),
        meta: { title: '收发文统计', icon: 'pie' }
      }
    ]
  }
]
