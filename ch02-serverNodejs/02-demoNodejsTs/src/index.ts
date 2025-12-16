const fname: string = 'Anh đẹp trai'
console.log(fname)

type Handle = () => Promise<string>
//định nghĩa 1 kiểu dữ liệu tên là Handle
//Handle là dạng hàm trả về promise và promise này nếu .then thì đc string

//xài: tạo hàm handleF
const handleF: Handle = () => Promise.resolve(fname + 'ahihi')

handleF().then((res) => {
  console.log(res)
})

const person: { name: string; age: number } = {
  name: 'Điệp',
  age: 15
}
