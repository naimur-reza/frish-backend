import bcrypt from 'bcryptjs'

const hashPassword = (password: string) => {
  const saltRounds = 10
  const hashedPassword = bcrypt.hashSync(password, saltRounds)
  return hashedPassword
}

export default hashPassword
