const $ = (selector) => document.querySelector(selector);

async function call(method, path, body) {
  const response = await fetch(path, {
    method,
    headers: body ? { 'content-type': 'application/json' } : {},
    body: body && JSON.stringify(body),
  });
  const data = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

const toast = (message) => ($('#toast').textContent = message);
const report = (error) => toast(error.message);

function element(tag, props) {
  return Object.assign(document.createElement(tag), props);
}

// User text only goes through textContent and value, never innerHTML.
function render(todo) {
  const item = element('li', {});
  item.dataset.testid = 'todo-item';

  const checkbox = element('input', { type: 'checkbox', checked: todo.done });
  const label = element('label', {});
  label.append(checkbox, ' ', element('span', { textContent: todo.title }));
  const edit = element('button', { type: 'button', textContent: 'Edit' });
  const remove = element('button', { type: 'button', textContent: 'Delete' });

  checkbox.onchange = () =>
    call('PATCH', `/api/todos/${todo.id}`, { done: checkbox.checked })
      .then(() => toast('Todo updated'))
      .catch(report);

  edit.onclick = () => {
    const input = element('input', { value: todo.title, maxLength: 200 });
    input.setAttribute('aria-label', 'Edit title');
    const save = element('button', { type: 'button', textContent: 'Save' });
    save.onclick = () =>
      call('PATCH', `/api/todos/${todo.id}`, { title: input.value })
        .then((updated) => {
          item.replaceWith(render(updated));
          toast('Todo updated');
        })
        .catch(report);
    item.replaceChildren(input, save);
    input.focus();
  };

  remove.onclick = () =>
    call('DELETE', `/api/todos/${todo.id}`)
      .then(() => {
        item.remove();
        toast('Todo deleted');
      })
      .catch(report);

  item.append(label, edit, remove);
  return item;
}

if ($('#login')) {
  $('#login').onsubmit = (event) => {
    event.preventDefault();
    call('POST', '/api/login', Object.fromEntries(new FormData(event.target)))
      .then(() => location.assign('/todos'))
      .catch((error) => ($('#error').textContent = error.message));
  };
}

if ($('#logout')) {
  $('#logout').onclick = () => call('POST', '/api/logout').then(() => location.assign('/login'));
}

if ($('#add')) {
  $('#add').onsubmit = (event) => {
    event.preventDefault();
    const form = event.target;
    call('POST', '/api/todos', { title: form.elements.title.value })
      .then((todo) => {
        $('#todos').append(render(todo));
        form.reset();
        toast('Todo added');
      })
      .catch(report);
  };
  // Add stays disabled until the list has loaded, so a new todo cannot be shown twice.
  call('GET', '/api/todos')
    .then((todos) => {
      $('#todos').append(...todos.map(render));
      $('#add button').disabled = false;
    })
    .catch(report);
}
