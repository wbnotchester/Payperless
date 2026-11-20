// Guarda o token de sessão do lado do cliente (igual em modo mock e http).

const KEY = 'payperless.token'

function storage() {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export const tokenStore = {
  get() {
    try {
      return storage()?.getItem(KEY) ?? null
    } catch {
      return null
    }
  },
  set(token) {
    try {
      storage()?.setItem(KEY, token)
    } catch {
      // Sem armazenamento (modo privado): a sessão dura só enquanto a página estiver aberta
    }
  },
  clear() {
    try {
      storage()?.removeItem(KEY)
    } catch {
      // ignorar
    }
  },
}
