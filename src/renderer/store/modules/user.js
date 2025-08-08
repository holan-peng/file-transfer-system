const user = {
  state: {
    token: JSON.parse(localStorage.getItem('token')),
    name: JSON.parse(localStorage.getItem('name')),
    roles: JSON.parse(localStorage.getItem('roles'))
    // token: 'admin',
    // name: 'Super Admin',
    // roles: ['admin']
  },

  mutations: {
    SET_TOKEN: (state, token) => {
      localStorage.setItem('token', JSON.stringify(token))
      state.token = token
    },
    SET_NAME: (state, name) => {
      localStorage.setItem('name', JSON.stringify(name))
      state.name = name
    },
    SET_USER_ID: (state, user_id) => {
      localStorage.setItem('user_id', JSON.stringify(user_id))
      state.user_id = user_id
    },
    SET_ROLES: (state, roles) => {
      localStorage.setItem('roles', JSON.stringify(roles))
      state.roles = roles
    },
    SET_OTIME: (state, otime) => {
      localStorage.setItem('o_time', otime)
      state.o_time = otime
    }
  },

  actions: {
    // 登录
    Login ({
      commit
    }, data) {
      return new Promise((resolve, reject) => {
        // console.log('这是传过来的登录信息', data)
        commit('SET_TOKEN', data.account)
        commit('SET_ROLES', data.type)
        commit('SET_NAME', data.name)
        commit('SET_USER_ID', data.id)
        resolve()
      })
    },
    // 设置超时时间
    SetOTime ({
      commit
    }, data) {
      return new Promise((resolve, reject) => {
        commit('SET_OTIME', data)
        resolve()
      })
    },
    // 登出
    LogOut ({
      commit,
      state
    }) {
      return new Promise((resolve, reject) => {
        commit('SET_TOKEN', '')
        commit('SET_ROLES', [])
        resolve()
      })
    },

    // 前端 登出
    FedLogOut ({
      commit
    }) {
      return new Promise(resolve => {
        commit('SET_TOKEN', '')
        resolve()
      })
    }
  }
}

export default user
