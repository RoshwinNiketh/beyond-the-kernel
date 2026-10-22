-- Initial topic catalog. Safe to rerun; preserves organizer edits.
insert into public.topics(id,title,category,coverage,weightage,max_teams,display_order) values
('main-memory','Main Memory and Allocation','Memory',ARRAY['Main memory','Swapping','Contiguous memory allocation','Allocating kernel memory'],3,1,1),
('paging','Paging and Segmentation','Memory',ARRAY['Segmentation','Paging','Structure of the page table'],3,1,2),
('virtual-memory','Virtual Memory Techniques','Memory',ARRAY['Virtual memory introduction','Demand paging','Copy-on-write','Memory-mapped files'],3,1,3),
('page-replacement','Page Replacement and Thrashing','Memory',ARRAY['Page replacement','Allocation of frames','Thrashing'],3,1,4),
('disk-management','Disk Organization, Scheduling and Management','Storage',ARRAY['Disk structure','Disk attachment','Disk scheduling','Disk management','Swap-space management'],3,1,5),
('raid','RAID and Storage Reliability','Storage',ARRAY['RAID structure','RAID levels','Redundancy','Performance and reliability tradeoffs'],2,1,6),
('file-systems','File-System Interface and Organization','Storage',ARRAY['File concept','Access methods','Directory and disk structure','File-system mounting','File sharing','Protection'],3,1,7),
('protection','Protection Principles and Domains','Security',ARRAY['Goals of protection','Principles of protection','Domain of protection'],2,1,8),
('access-control','Access Matrices and Access Control','Security',ARRAY['Access matrix','Implementation of the access matrix','Access control','Revocation of access rights'],3,1,9),
('capabilities','Capability-Based and Language-Based Protection','Security',ARRAY['Capability-based systems','Language-based protection'],2,1,10),
('security-threats','Security Threats and Defenses','Security',ARRAY['The security problem','Program threats','System and network threats','Implementing security defenses','Firewalling to protect systems and networks','Computer-security classifications'],3,1,11),
('cryptography','Cryptography and User Authentication','Security',ARRAY['Cryptography as a security tool','User authentication'],3,1,12)
on conflict(id) do nothing;
