const cl=console.log;

const todoForm=document.getElementById('todoForm')
const titleControl=document.getElementById('title')
const completedControl=document.getElementById('completed')
const userIdControl=document.getElementById('userId')
const addBtn=document.getElementById('addBtn')
const updateBtn=document.getElementById('updateBtn')
const todoContainer=document.getElementById('todoContainer')
const spinner=document.getElementById('spinner')

let todoArr=[];

let BASE_URL=`https://jsonplaceholder.typicode.com`
let POST_URL=`${BASE_URL}/todos`

function snackBar(msg,i){
    Swal.fire({
        title:msg,
        icon:i,
        timer:3000
    })
}

function updateSr(){
    document.querySelectorAll('tbody tr').forEach((row,i)=>{
        row.children[0].textContent=i+1
    })
}
function toolTips(){
      $('[data-toggle="tooltip"]').tooltip()
}

function makeApiCall(method,api_url,body=null,successCb,errorCb){

    spinner.classList.remove('d-none')

    let xhr=new XMLHttpRequest()
    xhr.open(method,api_url)
    xhr.setRequestHeader('Content-Type','application/json;charset=UTF-8')
    xhr.send(body?JSON.stringify(body):null)
    xhr.onload=function(){
        if(xhr.status>=200 && xhr.status<=299){
            let res=JSON.parse(xhr.response)
            if(method==='GET' && Array.isArray(res))
            {
                successCb(res.reverse())
            }else if(method==='GET' || method==='PATCH' || method==='PUT'){
                successCb(res)
            }else if(method==='POST'){
                successCb(body,res.id)
            }else{
                successCb()
            }
        }else{
            errorCb(xhr.response)
        }
        spinner.classList.add('d-none')
    }
    xhr.onerror=function(){
        spinner.classList.add('d-none')
        errorCb(xhr.response)
    }
}

function templating(arr){
    let res=''
    arr.forEach((p,i)=>{
        res += `<tr id="${p.id}">
                            <td>${i+1}</td>
                            <td>${p.title}</td>
                            <td>${p.userId}</td>
                            <td>${p.completed?'Completed':'Pending'}</td>
                            <td><i class="fa-solid fa-pen-to-square fa-2x text-primary"
                            onclick="onEdit(this)"></i></td>
                            <td><i class="fa-solid fa-trash-can fa-2x text-danger"
                            onclick="onRemove(this)"></i></td>
                        </tr>`
    })
    todoContainer.innerHTML=res
}

makeApiCall('GET',POST_URL,null,templating,snackBar)

function onsubmitTodo(ele){
    ele.preventDefault()
    let new_todo={
        title:titleControl.value,
        userId:userIdControl.value,
        completed:completedControl.value==='true'
    }

    makeApiCall('POST',POST_URL,new_todo,onCreateTodo,snackBar)
}

function onCreateTodo(res,i){
    let tr=document.createElement('tr')
    tr.id=i
    tr.innerHTML=`<td>${length-1}</td>
                            <td>${res.title}</td>
                            <td>${res.userId}</td>
                            <td>${res.completed?'Completed':'Pending'}</td>
                            <td><i class="fa-solid fa-pen-to-square fa-2x text-primary"
                            onclick="onEdit(this)"></i></td>
                            <td><i class="fa-solid fa-trash-can fa-2x text-danger"
                            onclick="onRemove(this)"></i></td>`
                    todoContainer.prepend(tr)
                    updateSr()
                    todoForm.reset ()
                    snackBar(`The new Todo with Id ${tr.id} created..`,'success')
}

function onRemove(ele){
    let REMOVE_ID=ele.closest('tr').id
    localStorage.setItem('REMOVE_ID',REMOVE_ID)

    Swal.fire({
  title: "Are you sure?",
  text: "You won't be able to revert this!",
  icon: "warning",
  showCancelButton: true,
  confirmButtonColor: "#3085d6",
  cancelButtonColor: "#d33",
  confirmButtonText: "Yes, delete it!"
}).then((result) => {
  if (result.isConfirmed){
    let REMOVE_URL=`${BASE_URL}/todos/${REMOVE_ID}`

    makeApiCall('DELETE',REMOVE_URL,null,removeRow,snackBar)
  }
});
}
function removeRow(){
    let remove_id=localStorage.getItem('REMOVE_ID')
    document.getElementById(remove_id).remove()
    updateSr()
    snackBar(`The Todo with Id ${remove_id} deleted..`,'success')
}

function onEdit(ele){
    let EDIT_ID=ele.closest('tr').id
    localStorage.setItem('EDIT_ID',EDIT_ID)

    let edit_url=`${BASE_URL}/todos/${EDIT_ID}`

    makeApiCall('GET',edit_url,null,patchData,snackBar)
}
function patchData(res){
    titleControl.value=res.title;
    completedControl.value=res.completed;
    userIdControl.value=res.userId;

    todoForm.scrollIntoView({
        behavior:'smooth',
        block:'center'
    })
    addBtn.classList.add('d-none')
    updateBtn.classList.remove('d-none')

}

function onUpdateTodo(){
    let UPDATE_ID=localStorage.getItem('EDIT_ID')
    let UPDATE_URL=`${BASE_URL}/todos/${UPDATE_ID}`
    let UPDATE_TODO={
        title:titleControl.value,
        userId:userIdControl.value,
        completed:completedControl.value === 'true',
        id:UPDATE_ID
    }

    makeApiCall('PATCH',UPDATE_URL,UPDATE_TODO,updateOnUi,snackBar)
}

function updateOnUi(res){
    let tr=document.getElementById(res.id).children;
    
    tr[1].innerHTML=res.title;
    tr[2].innerHTML=res.userId;
    tr[3].innerHTML=res.completed?'Completed':'Pending'

    let updatedRow=document.getElementById(res.id)
    updatedRow.classList.add('bg')
    updatedRow.scrollIntoView({
        behavior:'smooth',
        block:'center'
    })

    setTimeout(() => {
          updatedRow.classList.remove('bg')
        
    }, 3000);
    todoForm.reset()
    addBtn.classList.remove('d-none')
    updateBtn.classList.add('d-none')
    snackBar(`The Todo with id ${res.id} updated ..`,'success')

}
todoForm.addEventListener('submit',onsubmitTodo)
updateBtn.addEventListener('click',onUpdateTodo)