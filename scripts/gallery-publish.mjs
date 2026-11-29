import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import os from 'node:os'
import { readFile } from 'node:fs/promises'
const exec = promisify(execFile)
const run = async (command, args, timeout=180000) => (await exec(command,args,{timeout,maxBuffer:4*1024*1024})).stdout.trim()
const galleryPaths=['content/gallery.json','public/assets/gallery']
const allowed = file => file==='content/gallery.json'||file.startsWith('public/assets/gallery/')
export async function publishGallery(report) {
  if(await run('git',['branch','--show-current'])!=='main') throw Error('Publishing requires the main branch.')
  const staged=await run('git',['diff','--cached','--name-only'])
  if(staged) throw Error('There are staged changes. Ask Codex to review them before publishing.')
  const changed=await run('git',['diff','--name-only'])
  const untracked=await run('git',['ls-files','--others','--exclude-standard'])
  if([...changed.split('\n'),...untracked.split('\n')].filter(Boolean).some(p=>!allowed(p))) throw Error('Other website changes need review before publishing. Ask Codex to finish or save them first.')
  report('Checking GitHub…')
  await run('git',['fetch','origin','main'])
  try { await run('git',['merge-base','--is-ancestor','origin/main','HEAD']) }
  catch { throw Error('GitHub has new changes. Ask Codex to sync them before retrying.') }
  const ahead=await run('git',['diff','--name-only','origin/main..HEAD'])
  if(ahead.split('\n').filter(Boolean).some(p=>!allowed(p))) throw Error('Unpublished website code needs review before publishing gallery changes.')
  report('Building website and checking gallery descriptions…')
  await run('npm',['run','build'])
  await run('npm',['run','check:seo'])
  await run('git',['add','--',...galleryPaths])
  if(await run('git',['diff','--cached','--name-only'])) await run('git',['commit','-m','Update gallery photographs and recollections','--',...galleryPaths])
  const revision=await run('git',['rev-parse','HEAD'])
  report('Uploading to GitHub…')
  await run('git',['push','origin','main'])
  const ssh=['-i',`${os.homedir()}/.ssh/zoi_aliyun_deploy_ed25519`,'-o','IdentitiesOnly=yes','-o','BatchMode=yes','-o','ConnectTimeout=10','root@47.76.238.44']
  report('Waiting for Aliyun deployment…')
  await run('ssh',[...ssh,'systemctl start --no-block jojo-update.service'])
  for(let attempt=0;attempt<60;attempt++) {
    const deployed=await run('ssh',[...ssh,'cat /opt/jojo/current/.deployed-revision'],20000)
    if(deployed===revision) {
      const response=await fetch(`https://jojo.entropyfield.com/gallery/?revision=${revision}`,{signal:AbortSignal.timeout(20000),cache:'no-store'})
      if(!response.ok) throw Error('Server revision updated, but the public gallery check failed. Ask Codex to inspect deployment.')
      if(await response.text()!==await readFile('dist/gallery/index.html','utf8')) throw Error('Server revision updated, but the public gallery differs from the local build. Ask Codex to inspect deployment.')
      return revision
    }
    await new Promise(resolve=>setTimeout(resolve,5000))
  }
  throw Error('Uploaded to GitHub; Aliyun has not confirmed this revision yet. Ask Codex to inspect deployment.')
}
